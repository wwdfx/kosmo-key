import Stripe from 'stripe';
import { env, isStripeConfigured } from '../config/env.js';
import {
  KOSMO_PRODUCTS,
  KOSMO_PROGRAMS,
  KOSMO_SERVICES,
  KOSMO_THERAPIES,
} from '../data/seed.js';
import {
  CheckoutLineItemInput,
  CreateCheckoutSessionRequest,
  CreateCheckoutSessionResponse,
  OrderRecord,
  PurchasableItemType,
} from '../models/catalog.types.js';
import {
  getCmsContent,
  loadPersistedOrders,
  persistOrders,
} from './cms.service.js';
import {
  sendCourseEnrollmentEmail,
  sendOrderConfirmationEmails,
} from './email.service.js';
import { enrollStudentInCourse, getCourseBySlug } from './lms.service.js';

const stripeClient = isStripeConfigured
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

const ordersStore: Map<string, OrderRecord> = new Map();
const emailedOrderIds: Set<string> = new Set();

// Hydrate persisted orders on startup
for (const savedOrder of loadPersistedOrders()) {
  ordersStore.set(savedOrder.orderId, savedOrder);
  ordersStore.set(savedOrder.stripeSessionId, savedOrder);
  if (savedOrder.status === 'PAID') {
    emailedOrderIds.add(savedOrder.orderId);
  }
}

function saveOrdersSnapshot(): void {
  persistOrders(listAllOrders());
}

function notifyPaidOrderOnce(order: OrderRecord): void {
  if (emailedOrderIds.has(order.orderId)) return;
  emailedOrderIds.add(order.orderId);
  void sendOrderConfirmationEmails(order);

  // Auto-enroll customer in any purchased self-paced courses
  if (order.customerEmail) {
    for (const item of order.items) {
      if (item.itemType === 'course') {
        const course = getCourseBySlug(item.itemId);
        if (course) {
          enrollStudentInCourse({
            email: order.customerEmail,
            courseSlug: course.slug,
            source: 'stripe',
            orderId: order.orderId,
          });
          void sendCourseEnrollmentEmail({
            toEmail: order.customerEmail,
            courseTitle: course.title,
            courseSlug: course.slug,
            instructorName: course.instructorName,
          });
        }
      }
    }
  }
}

interface ResolvedLineItem {
  itemType: PurchasableItemType;
  itemId: string;
  slug: string;
  title: string;
  description: string;
  unitPriceEur: number;
  unitPriceCents: number;
  quantity: number;
  requiresShipping: boolean;
  calendlyUrl?: string;
}

export function resolveCatalogItem(
  input: CheckoutLineItemInput
): ResolvedLineItem | null {
  const key = input.itemId.trim().toLowerCase();
  const quantity = Math.max(1, Math.floor(Number(input.quantity) || 1));
  const cms = getCmsContent();

  if (input.itemType === 'programa') {
    const progKey = key === 'origen' ? 'programa-origen' : key;
    const cmsProg = cms.programas.items.find(
      (p) => p.id.toLowerCase() === progKey || p.slug.toLowerCase() === progKey
    );
    if (cmsProg) {
      return {
        itemType: 'programa',
        itemId: cmsProg.id,
        slug: cmsProg.slug,
        title: cmsProg.title,
        description: cmsProg.subtitle,
        unitPriceEur: cmsProg.priceEur,
        unitPriceCents: Math.round(cmsProg.priceEur * 100),
        quantity,
        requiresShipping: false,
      };
    }
    const prog = KOSMO_PROGRAMS.find(
      (p) => p.id.toLowerCase() === progKey || p.slug.toLowerCase() === progKey
    );
    if (!prog) return null;
    return {
      itemType: 'programa',
      itemId: prog.id,
      slug: prog.slug,
      title: prog.title,
      description: prog.subtitle,
      unitPriceEur: prog.priceEur,
      unitPriceCents: prog.priceCents,
      quantity,
      requiresShipping: false,
    };
  }

  if (input.itemType === 'producto') {
    const cmsProd = cms.productos.items.find(
      (p) => p.id.toLowerCase() === key || p.slug.toLowerCase() === key
    );
    if (cmsProd) {
      return {
        itemType: 'producto',
        itemId: cmsProd.id,
        slug: cmsProd.slug,
        title: cmsProd.title,
        description: cmsProd.shippingNote || cmsProd.description,
        unitPriceEur: cmsProd.priceEur,
        unitPriceCents: Math.round(cmsProd.priceEur * 100),
        quantity,
        requiresShipping: true,
      };
    }
    const prod = KOSMO_PRODUCTS.find(
      (p) => p.id.toLowerCase() === key || p.slug.toLowerCase() === key
    );
    if (!prod) return null;
    return {
      itemType: 'producto',
      itemId: prod.id,
      slug: prod.slug,
      title: prod.title,
      description: prod.subtitle,
      unitPriceEur: prod.priceEur,
      unitPriceCents: prod.priceCents,
      quantity,
      requiresShipping: prod.requiresShipping,
      calendlyUrl: prod.calendlyUrl,
    };
  }

  if (input.itemType === 'terapia') {
    const cmsTer = cms.terapias.items.find(
      (t) => t.id.toLowerCase() === key || t.slug.toLowerCase() === key
    );
    if (cmsTer) {
      return {
        itemType: 'terapia',
        itemId: cmsTer.id,
        slug: cmsTer.slug,
        title: `Terapia: ${cmsTer.title}`,
        description: cmsTer.description,
        unitPriceEur: cmsTer.priceEur,
        unitPriceCents: Math.round(cmsTer.priceEur * 100),
        quantity,
        requiresShipping: false,
        calendlyUrl: cmsTer.calendlyUrl || undefined,
      };
    }
    const ter = KOSMO_THERAPIES.find(
      (t) =>
        t.id.toLowerCase() === key ||
        t.slug.toLowerCase() === key ||
        t.calendlyEventSlug.toLowerCase() === key
    );
    if (!ter) return null;
    return {
      itemType: 'terapia',
      itemId: ter.id,
      slug: ter.slug,
      title: `Terapia: ${ter.title} (${ter.facilitatorName})`,
      description: ter.subtitle,
      unitPriceEur: ter.priceEur,
      unitPriceCents: ter.priceCents,
      quantity,
      requiresShipping: false,
      calendlyUrl: ter.calendlyUrl,
    };
  }

  if (input.itemType === 'servicio') {
    const cmsSrv = cms.servicios.items.find(
      (s) => s.id.toLowerCase() === key || s.slug.toLowerCase() === key
    );
    if (cmsSrv && cmsSrv.priceEur) {
      return {
        itemType: 'servicio',
        itemId: cmsSrv.id,
        slug: cmsSrv.slug,
        title: cmsSrv.title,
        description: cmsSrv.description,
        unitPriceEur: cmsSrv.priceEur,
        unitPriceCents: Math.round(cmsSrv.priceEur * 100),
        quantity,
        requiresShipping: false,
        calendlyUrl: cmsSrv.calendlyUrl || undefined,
      };
    }
    const srv = KOSMO_SERVICES.find(
      (s) => s.id.toLowerCase() === key || s.slug.toLowerCase() === key
    );
    if (!srv || !srv.priceEur) return null;
    return {
      itemType: 'servicio',
      itemId: srv.id,
      slug: srv.slug,
      title: srv.title,
      description: srv.shortDescription,
      unitPriceEur: srv.priceEur,
      unitPriceCents: srv.priceEur * 100,
      quantity,
      requiresShipping: false,
      calendlyUrl: srv.calendlyUrl,
    };
  }

  if (input.itemType === 'course') {
    const course = getCourseBySlug(key);
    if (!course) return null;
    return {
      itemType: 'course',
      itemId: course.slug,
      slug: course.slug,
      title: `Curso: ${course.title}`,
      description: course.subtitle,
      unitPriceEur: course.priceEur,
      unitPriceCents: Math.round(course.priceEur * 100),
      quantity,
      requiresShipping: false,
    };
  }

  return null;
}

export async function createStripeCheckoutSession(
  payload: CreateCheckoutSessionRequest
): Promise<CreateCheckoutSessionResponse> {
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new Error('At least one item is required to create a checkout session.');
  }

  const resolvedItems: ResolvedLineItem[] = [];
  for (const rawItem of payload.items) {
    const resolved = resolveCatalogItem(rawItem);
    if (!resolved) {
      throw new Error(
        `Invalid or non-purchasable catalog item: [${rawItem.itemType}] ${rawItem.itemId}`
      );
    }
    resolvedItems.push(resolved);
  }

  const totalCents = resolvedItems.reduce(
    (sum, item) => sum + item.unitPriceCents * item.quantity,
    0
  );
  const totalEur = totalCents / 100;
  const requiresShipping = resolvedItems.some((item) => item.requiresShipping);
  const calendlyNextStepUrl = resolvedItems.find(
    (item) => item.calendlyUrl
  )?.calendlyUrl;

  const orderId = `KK-${Date.now().toString().slice(-6)}-${Math.random()
    .toString(36)
    .substring(2, 5)
    .toUpperCase()}`;

  const defaultSuccessUrl = `${env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${orderId}`;
  const defaultCancelUrl = `${env.FRONTEND_URL}/checkout/cancel?order_id=${orderId}`;

  const successUrl = payload.successUrl || defaultSuccessUrl;
  const cancelUrl = payload.cancelUrl || defaultCancelUrl;

  if (stripeClient) {
    const mode: 'stripe_live' | 'stripe_test' = env.STRIPE_SECRET_KEY.startsWith(
      'sk_live_'
    )
      ? 'stripe_live'
      : 'stripe_test';

    const session = await stripeClient.checkout.sessions.create({
      mode: 'payment',
      customer_email: payload.customerEmail || undefined,
      line_items: resolvedItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: 'eur',
          unit_amount: item.unitPriceCents,
          product_data: {
            name: item.title,
            description: item.description,
            metadata: {
              itemType: item.itemType,
              itemId: item.itemId,
              slug: item.slug,
            },
          },
        },
      })),
      shipping_address_collection: requiresShipping
        ? {
            allowed_countries: ['ES', 'PT', 'FR', 'IT', 'DE', 'NL', 'BE', 'GB', 'US'],
          }
        : undefined,
      payment_intent_data: {
        metadata: {
          source: 'kosmokey-web',
          orderId,
          customerName: payload.customerName || '',
        },
      },
      metadata: {
        source: 'kosmokey-web',
        orderId,
        customerName: payload.customerName || '',
        calendlyNextStepUrl: calendlyNextStepUrl || '',
        ...(payload.metadata || {}),
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    const record: OrderRecord = {
      orderId,
      stripeSessionId: session.id,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      items: resolvedItems.map((i) => ({
        itemType: i.itemType,
        itemId: i.itemId,
        title: i.title,
        unitPriceEur: i.unitPriceEur,
        quantity: i.quantity,
      })),
      totalEur,
      totalCents,
      currency: 'EUR',
      status: 'PENDING',
      mode,
      calendlyNextStepUrl,
      createdAt: new Date().toISOString(),
    };

    ordersStore.set(session.id, record);
    ordersStore.set(orderId, record);
    saveOrdersSnapshot();

    return {
      orderId,
      sessionId: session.id,
      checkoutUrl: session.url || successUrl,
      mode,
      currency: 'EUR',
      totalEur,
      totalCents,
      requiresShipping,
      calendlyNextStepUrl,
    };
  }

  // Fallback Mock Checkout Session when STRIPE_SECRET_KEY from Ona is not configured yet
  const mockSessionId = `cs_mock_${Date.now()}_${Math.random()
    .toString(36)
    .substring(2, 8)}`;
  const mockCheckoutUrl = successUrl.replace(
    '{CHECKOUT_SESSION_ID}',
    mockSessionId
  );

  const mockRecord: OrderRecord = {
    orderId,
    stripeSessionId: mockSessionId,
    customerName: payload.customerName,
    customerEmail: payload.customerEmail,
    items: resolvedItems.map((i) => ({
      itemType: i.itemType,
      itemId: i.itemId,
      title: i.title,
      unitPriceEur: i.unitPriceEur,
      quantity: i.quantity,
    })),
    totalEur,
    totalCents,
    currency: 'EUR',
    status: 'PAID',
    mode: 'mock',
    calendlyNextStepUrl,
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
  };

  ordersStore.set(mockSessionId, mockRecord);
  ordersStore.set(orderId, mockRecord);
  saveOrdersSnapshot();
  notifyPaidOrderOnce(mockRecord);

  return {
    orderId,
    sessionId: mockSessionId,
    checkoutUrl: mockCheckoutUrl,
    mode: 'mock',
    currency: 'EUR',
    totalEur,
    totalCents,
    requiresShipping,
    calendlyNextStepUrl,
  };
}

export async function getOrderBySessionOrId(
  idOrSessionId: string
): Promise<OrderRecord | null> {
  const record = ordersStore.get(idOrSessionId) || null;
  if (!record) return null;

  if (
    stripeClient &&
    record.status === 'PENDING' &&
    record.stripeSessionId.startsWith('cs_')
  ) {
    try {
      const session = await stripeClient.checkout.sessions.retrieve(
        record.stripeSessionId
      );
      if (session.payment_status === 'paid' || session.status === 'complete') {
        record.status = 'PAID';
        record.paidAt = record.paidAt || new Date().toISOString();
        if (session.customer_details?.email) {
          record.customerEmail = session.customer_details.email;
        }
        if (session.customer_details?.name) {
          record.customerName = session.customer_details.name;
        }
        saveOrdersSnapshot();
        notifyPaidOrderOnce(record);
      }
    } catch {
      // Keep current record state if Stripe lookup fails transiently
    }
  }

  return record;
}

export function listAllOrders(): OrderRecord[] {
  const unique = new Map<string, OrderRecord>();
  for (const record of ordersStore.values()) {
    unique.set(record.orderId, record);
  }
  return Array.from(unique.values());
}

export interface ProcessedPaymentItem {
  id: string;
  orderId?: string;
  customerName?: string;
  customerEmail?: string;
  description: string;
  amountEur: number;
  refundedEur: number;
  currency: string;
  status: 'PAID' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'PENDING' | 'FAILED';
  source: 'stripe' | 'local';
  receiptUrl?: string;
  createdAt: string;
}

export interface MonthlyRevenuePoint {
  key: string;
  label: string;
  revenueEur: number;
  count: number;
}

export interface StripeRevenueSummary {
  stripeMode: 'stripe_live' | 'stripe_test' | 'mock';
  currency: 'EUR';
  totalRevenueEur: number;
  last30DaysRevenueEur: number;
  todayRevenueEur: number;
  averageOrderEur: number;
  paidCount: number;
  refundedCount: number;
  pendingCount: number;
  availableBalanceEur: number;
  pendingBalanceEur: number;
  monthlyRevenue: MonthlyRevenuePoint[];
  recentPayments: ProcessedPaymentItem[];
  syncedAt: string;
  error?: string;
}

const MONTH_LABELS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

function buildLast6MonthsBuckets(): Map<string, MonthlyRevenuePoint> {
  const buckets = new Map<string, MonthlyRevenuePoint>();
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    buckets.set(key, {
      key,
      label: `${MONTH_LABELS_ES[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(-2)}`,
      revenueEur: 0,
      count: 0,
    });
  }
  return buckets;
}

export async function getStripeRevenueSummary(): Promise<StripeRevenueSummary> {
  const stripeMode: 'stripe_live' | 'stripe_test' | 'mock' = stripeClient
    ? env.STRIPE_SECRET_KEY.startsWith('sk_live_')
      ? 'stripe_live'
      : 'stripe_test'
    : 'mock';

  const nowMs = Date.now();
  const thirtyDaysAgoMs = nowMs - 30 * 24 * 60 * 60 * 1000;
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  const buckets = buildLast6MonthsBuckets();
  const localOrders = listAllOrders();

  if (stripeClient) {
    try {
      const [chargesList, sessionsList] = await Promise.all([
        stripeClient.charges.list({ limit: 100 }),
        stripeClient.checkout.sessions.list({ limit: 100 }),
      ]);

      // Only include sessions created by this website (tagged with metadata.orderId = "KK-..." or source = "kosmokey-web")
      const websiteSessions = sessionsList.data.filter(
        (s) =>
          s.metadata?.source === 'kosmokey-web' ||
          Boolean(s.metadata?.orderId && s.metadata.orderId.startsWith('KK-'))
      );

      const sessionByPi = new Map<
        string,
        {
          orderId?: string;
          email?: string;
          name?: string;
          amountTotal: number;
          created: number;
        }
      >();
      let pendingSessionsCount = 0;

      for (const s of websiteSessions) {
        if (s.status === 'open') pendingSessionsCount++;
        const piId =
          typeof s.payment_intent === 'string'
            ? s.payment_intent
            : s.payment_intent?.id;
        if (piId) {
          sessionByPi.set(piId, {
            orderId: s.metadata?.orderId,
            email: s.customer_details?.email || s.customer_email || undefined,
            name: s.customer_details?.name || s.metadata?.customerName || undefined,
            amountTotal: s.amount_total || 0,
            created: s.created,
          });
        }
      }

      let totalRevenueCents = 0;
      let last30DaysCents = 0;
      let todayCents = 0;
      let paidCount = 0;
      let refundedCount = 0;

      const payments: ProcessedPaymentItem[] = [];

      for (const ch of chargesList.data) {
        const piId =
          typeof ch.payment_intent === 'string'
            ? ch.payment_intent
            : ch.payment_intent?.id;
        const matchedSession = piId ? sessionByPi.get(piId) : undefined;
        const isWebsiteCharge =
          Boolean(matchedSession) ||
          ch.metadata?.source === 'kosmokey-web' ||
          Boolean(ch.metadata?.orderId && ch.metadata.orderId.startsWith('KK-'));

        if (!isWebsiteCharge) {
          continue;
        }

        const orderId = matchedSession?.orderId || ch.metadata?.orderId;
        const createdMs = ch.created * 1000;
        const matchedLocal = orderId ? ordersStore.get(orderId) : undefined;

        const netCents =
          ch.paid && ch.status === 'succeeded'
            ? Math.max(0, ch.amount - ch.amount_refunded)
            : 0;

        let status: ProcessedPaymentItem['status'] = 'PENDING';
        if (ch.refunded) {
          status = 'REFUNDED';
          refundedCount++;
        } else if (ch.amount_refunded > 0) {
          status = 'PARTIALLY_REFUNDED';
          paidCount++;
        } else if (ch.paid && ch.status === 'succeeded') {
          status = 'PAID';
          paidCount++;
        } else if (ch.status === 'failed') {
          status = 'FAILED';
        }

        if (netCents > 0) {
          totalRevenueCents += netCents;
          if (createdMs >= thirtyDaysAgoMs) last30DaysCents += netCents;
          if (createdMs >= todayMs) todayCents += netCents;

          const d = new Date(createdMs);
          const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
          const bucket = buckets.get(key);
          if (bucket) {
            bucket.revenueEur =
              Math.round((bucket.revenueEur + netCents / 100) * 100) / 100;
            bucket.count += 1;
          }
        }

        const itemDesc = matchedLocal
          ? matchedLocal.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')
          : ch.description || 'Pedido Web Kosmo Key';

        payments.push({
          id: ch.id,
          orderId,
          customerName:
            ch.billing_details?.name ||
            matchedSession?.name ||
            matchedLocal?.customerName ||
            undefined,
          customerEmail:
            ch.billing_details?.email ||
            ch.receipt_email ||
            matchedSession?.email ||
            matchedLocal?.customerEmail ||
            undefined,
          description: itemDesc,
          amountEur: Math.round(ch.amount) / 100,
          refundedEur: Math.round(ch.amount_refunded) / 100,
          currency: ch.currency.toUpperCase(),
          status,
          source: 'stripe',
          receiptUrl: ch.receipt_url || undefined,
          createdAt: new Date(createdMs).toISOString(),
        });
      }

      const totalRevenueEur = Math.round(totalRevenueCents) / 100;
      const averageOrderEur =
        paidCount > 0 ? Math.round((totalRevenueEur / paidCount) * 100) / 100 : 0;

      return {
        stripeMode,
        currency: 'EUR',
        totalRevenueEur,
        last30DaysRevenueEur: Math.round(last30DaysCents) / 100,
        todayRevenueEur: Math.round(todayCents) / 100,
        averageOrderEur,
        paidCount,
        refundedCount,
        pendingCount: pendingSessionsCount,
        availableBalanceEur: 0,
        pendingBalanceEur: 0,
        monthlyRevenue: Array.from(buckets.values()),
        recentPayments: payments.slice(0, 50),
        syncedAt: new Date().toISOString(),
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Stripe analytics lookup failed.';
      console.error('[stripe.service] getStripeRevenueSummary error:', message);
      return buildLocalFallbackSummary(stripeMode, localOrders, buckets, message);
    }
  }

  return buildLocalFallbackSummary(stripeMode, localOrders, buckets);
}

function buildLocalFallbackSummary(
  stripeMode: 'stripe_live' | 'stripe_test' | 'mock',
  orders: OrderRecord[],
  buckets: Map<string, MonthlyRevenuePoint>,
  error?: string
): StripeRevenueSummary {
  const nowMs = Date.now();
  const thirtyDaysAgoMs = nowMs - 30 * 24 * 60 * 60 * 1000;
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  let totalRevenueEur = 0;
  let last30DaysRevenueEur = 0;
  let todayRevenueEur = 0;
  let paidCount = 0;
  let pendingCount = 0;

  const recentPayments: ProcessedPaymentItem[] = orders
    .slice()
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map((o) => {
      const ts = Date.parse(o.paidAt || o.createdAt);
      if (o.status === 'PAID') {
        paidCount++;
        totalRevenueEur += o.totalEur;
        if (ts >= thirtyDaysAgoMs) last30DaysRevenueEur += o.totalEur;
        if (ts >= todayMs) todayRevenueEur += o.totalEur;

        const d = new Date(ts);
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
        const bucket = buckets.get(key);
        if (bucket) {
          bucket.revenueEur = Math.round((bucket.revenueEur + o.totalEur) * 100) / 100;
          bucket.count += 1;
        }
      } else if (o.status === 'PENDING') {
        pendingCount++;
      }

      return {
        id: o.stripeSessionId,
        orderId: o.orderId,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        description: o.items.map((i) => `${i.quantity}× ${i.title}`).join(', '),
        amountEur: o.totalEur,
        refundedEur: 0,
        currency: o.currency,
        status: o.status === 'PAID' ? 'PAID' : o.status === 'CANCELLED' ? 'FAILED' : 'PENDING',
        source: 'local',
        createdAt: o.createdAt,
      };
    });

  return {
    stripeMode,
    currency: 'EUR',
    totalRevenueEur: Math.round(totalRevenueEur * 100) / 100,
    last30DaysRevenueEur: Math.round(last30DaysRevenueEur * 100) / 100,
    todayRevenueEur: Math.round(todayRevenueEur * 100) / 100,
    averageOrderEur:
      paidCount > 0 ? Math.round((totalRevenueEur / paidCount) * 100) / 100 : 0,
    paidCount,
    refundedCount: 0,
    pendingCount,
    availableBalanceEur: 0,
    pendingBalanceEur: 0,
    monthlyRevenue: Array.from(buckets.values()),
    recentPayments: recentPayments.slice(0, 50),
    syncedAt: new Date().toISOString(),
    error,
  };
}

export function handleStripeWebhookEvent(
  rawBody: Buffer,
  signature: string | undefined
): { received: boolean; eventType: string; orderId?: string } {
  if (!stripeClient || !env.STRIPE_WEBHOOK_SECRET) {
    throw new Error(
      'Stripe webhook secret is not configured. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in .env.'
    );
  }
  if (!signature) {
    throw new Error('Missing stripe-signature header.');
  }

  const event = stripeClient.webhooks.constructEvent(
    rawBody,
    signature,
    env.STRIPE_WEBHOOK_SECRET
  );

  let orderId: string | undefined;

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    orderId = session.metadata?.orderId;
    const existing =
      ordersStore.get(session.id) || (orderId ? ordersStore.get(orderId) : null);

    if (existing) {
      existing.status = 'PAID';
      existing.paidAt = new Date().toISOString();
      if (session.customer_details?.email) {
        existing.customerEmail = session.customer_details.email;
      }
      if (session.customer_details?.name) {
        existing.customerName = session.customer_details.name;
      }
      saveOrdersSnapshot();
      notifyPaidOrderOnce(existing);
    }
  }

  return {
    received: true,
    eventType: event.type,
    orderId,
  };
}
