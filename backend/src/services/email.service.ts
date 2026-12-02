import nodemailer, { type Transporter } from 'nodemailer';
import {
  AccountApi,
  Configuration,
  SendApi,
  type V1SendRequest,
} from 'hostinger-mail-api-sdk';
import {
  env,
  isHostingerMailApiConfigured,
  isSmtpConfigured,
} from '../config/env.js';
import type { OrderRecord } from '../models/catalog.types.js';

let transporter: Transporter | null = null;
let cachedMailboxId: string | null = env.HOSTINGER_MAILBOX_ID || null;
let cachedMailboxAddress: string | null = null;

function getHostingerConfig(): Configuration | null {
  if (!isHostingerMailApiConfigured) return null;
  return new Configuration({
    accessToken: env.HOSTINGER_MAIL_API_KEY,
  });
}

async function resolveHostingerMailbox(): Promise<{
  resourceId: string;
  address: string;
} | null> {
  const cfg = getHostingerConfig();
  if (!cfg) return null;

  if (cachedMailboxId && cachedMailboxAddress) {
    return {
      resourceId: cachedMailboxId,
      address: cachedMailboxAddress,
    };
  }

  const accountApi = new AccountApi(cfg);
  const { data } = await accountApi.getCurrentAccount();
  const mailboxes = data?.data?.mailboxes || [];
  const preferred =
    mailboxes.find(
      (m) =>
        m.address?.toLowerCase() === env.ADMIN_NOTIFY_EMAIL.toLowerCase() ||
        m.resourceId === env.HOSTINGER_MAILBOX_ID
    ) || mailboxes[0];

  if (!preferred?.resourceId) {
    return null;
  }

  cachedMailboxId = preferred.resourceId;
  cachedMailboxAddress = preferred.address || env.ADMIN_NOTIFY_EMAIL;

  return {
    resourceId: cachedMailboxId,
    address: cachedMailboxAddress,
  };
}

function getTransporter(): Transporter | null {
  if (!isSmtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapKosmoTemplate(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#0a0a0a;color:#ffffff;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#111111;border:1px solid #262626;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:28px 32px;border-bottom:1px solid #222222;text-align:center;">
          <div style="font-size:20px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:#ffffff;">KOSMO KEY</div>
          <div style="margin-top:6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#b0ff32;">${escapeHtml(title)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;font-size:15px;line-height:1.7;color:#eaeaea;">
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:20px 32px;border-top:1px solid #222222;font-size:12px;color:#888888;text-align:center;">
          Kosmo Key · <a href="https://kosmokey.es" style="color:#b0ff32;text-decoration:none;">kosmokey.es</a> · info@kosmokey.es
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendMailSafe(options: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ sent: boolean; messageId?: string; provider?: string; error?: string }> {
  // 1. Preferred: Hostinger Mail API SDK
  if (isHostingerMailApiConfigured) {
    try {
      const cfg = getHostingerConfig()!;
      const mailbox = await resolveHostingerMailbox();
      if (!mailbox) {
        throw new Error('No managed Hostinger mailbox found for this API key.');
      }
      const sendApi = new SendApi(cfg);
      const payload = {
        to: [options.to],
        displayName: env.HOSTINGER_MAIL_DISPLAY_NAME,
        subject: options.subject,
        text: options.text,
        html: options.html,
      } as V1SendRequest;
      await sendApi.sendEmail(mailbox.resourceId, payload);
      return {
        sent: true,
        provider: 'hostinger-mail-api-sdk',
        messageId: `hostinger-${Date.now()}`,
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Hostinger Mail API send failed';
      console.error(
        `[email.service] Hostinger Mail API failed for ${options.to}:`,
        message
      );
      return { sent: false, provider: 'hostinger-mail-api-sdk', error: message };
    }
  }

  // 2. Fallback: SMTP via nodemailer
  const client = getTransporter();
  if (!client) {
    console.log(
      `[email.service] Mail not configured. Would send "${options.subject}" to ${options.to}`
    );
    return { sent: false, error: 'Email transport is not configured.' };
  }

  try {
    const info = await client.sendMail({
      from: env.SMTP_FROM,
      to: options.to,
      replyTo: options.replyTo,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return { sent: true, provider: 'smtp', messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP send failed';
    console.error(`[email.service] Failed to send email to ${options.to}:`, message);
    return { sent: false, provider: 'smtp', error: message };
  }
}

export async function verifySmtpConnection(): Promise<{
  configured: boolean;
  connected: boolean;
  provider?: string;
  host: string;
  port: number;
  user: string;
  mailboxResourceId?: string;
  error?: string;
}> {
  if (isHostingerMailApiConfigured) {
    try {
      const mailbox = await resolveHostingerMailbox();
      if (!mailbox) {
        return {
          configured: true,
          connected: false,
          provider: 'hostinger-mail-api-sdk',
          host: 'api.mail.hostinger.com',
          port: 443,
          user: env.ADMIN_NOTIFY_EMAIL,
          error: 'API key valid but no mailbox found.',
        };
      }
      return {
        configured: true,
        connected: true,
        provider: 'hostinger-mail-api-sdk',
        host: 'api.mail.hostinger.com',
        port: 443,
        user: mailbox.address,
        mailboxResourceId: mailbox.resourceId,
      };
    } catch (err) {
      return {
        configured: true,
        connected: false,
        provider: 'hostinger-mail-api-sdk',
        host: 'api.mail.hostinger.com',
        port: 443,
        user: env.ADMIN_NOTIFY_EMAIL,
        error:
          err instanceof Error
            ? err.message
            : 'Hostinger Mail API verification failed',
      };
    }
  }

  const client = getTransporter();
  if (!client) {
    return {
      configured: false,
      connected: false,
      provider: 'none',
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
      error: 'Email credentials are not configured.',
    };
  }
  try {
    await client.verify();
    return {
      configured: true,
      connected: true,
      provider: 'smtp',
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      provider: 'smtp',
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
      error: err instanceof Error ? err.message : 'SMTP verify failed',
    };
  }
}

export async function sendTestEmail(toEmail?: string) {
  const target = (toEmail || env.ADMIN_NOTIFY_EMAIL).trim();
  const modeLabel = isHostingerMailApiConfigured
    ? 'Hostinger Mail API SDK (api.mail.hostinger.com)'
    : `SMTP (${env.SMTP_HOST}:${env.SMTP_PORT})`;

  return sendMailSafe({
    to: target,
    subject: 'Kosmo Key — Prueba de envío de correo verificada',
    html: wrapKosmoTemplate(
      'Conexión de correo verificada',
      `<p>¡Hola!</p>
       <p>Este es un correo de verificación enviado desde el panel de administración de <strong>Kosmo Key</strong> usando <strong>${escapeHtml(modeLabel)}</strong> desde <code>${escapeHtml(env.ADMIN_NOTIFY_EMAIL)}</code>.</p>
       <p>Las notificaciones de pedidos Stripe, reservas, newsletter y lista de espera están activas.</p>`
    ),
    text: `Kosmo Key: prueba de envío de correo correcta vía ${modeLabel}.`,
  });
}

export async function sendNewsletterEmails(subscriberEmail: string): Promise<void> {
  await Promise.all([
    sendMailSafe({
      to: subscriberEmail,
      subject: 'Bienvenido/a a la newsletter de Kosmo Key',
      html: wrapKosmoTemplate(
        'Newsletter Kosmo Key',
        `<p>¡Hola!</p>
         <p>Gracias por unirte a la newsletter de <strong>Kosmo Key</strong>. Muy pronto recibirás novedades sobre nuestros programas, terapias, productos y experiencias.</p>
         <p style="margin-top:20px;"><a href="https://kosmokey.es" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#b0ff32;color:#000000;font-weight:700;text-decoration:none;">Explorar Kosmo Key</a></p>`
      ),
      text: 'Gracias por unirte a la newsletter de Kosmo Key. Te mantendremos al tanto de cada novedad.',
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: subscriberEmail,
      subject: `[Kosmo Key] Nueva suscripción newsletter: ${subscriberEmail}`,
      html: wrapKosmoTemplate(
        'Nueva suscripción',
        `<p>Un usuario se ha suscrito a la newsletter:</p>
         <p><strong>Email:</strong> ${escapeHtml(subscriberEmail)}</p>`
      ),
      text: `Nueva suscripción a la newsletter: ${subscriberEmail}`,
    }),
  ]);
}

export async function sendWaitlistEmails(
  email: string,
  fullName: string
): Promise<void> {
  await Promise.all([
    sendMailSafe({
      to: email,
      subject: 'Estás en la lista prioritaria — Experiencias Kosmo Key',
      html: wrapKosmoTemplate(
        'Lista Prioritaria · Experiencias',
        `<p>¡Hola!</p>
         <p>Hemos registrado tu correo en nuestra lista prioritaria de <strong>Experiencias Kosmo Key</strong>. Serás de las primeras personas en enterarte cuando abramos plazas.</p>`
      ),
      text: 'Hemos registrado tu correo en la lista prioritaria de Experiencias Kosmo Key.',
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: email,
      subject: `[Kosmo Key] Lista de espera Experiencias: ${email}`,
      html: wrapKosmoTemplate(
        'Nuevo registro · Experiencias',
        `<p>Nuevo registro en la lista de espera de Experiencias:</p>
         <p><strong>Nombre:</strong> ${escapeHtml(fullName)}<br/><strong>Email:</strong> ${escapeHtml(email)}</p>`
      ),
      text: `Nuevo registro en Experiencias: ${fullName} (${email})`,
    }),
  ]);
}

export async function sendServiceInquiryEmails(record: {
  serviceIdOrSlug: string;
  fullName: string;
  email: string;
  message: string;
  calendlyUrl: string;
}): Promise<void> {
  await Promise.all([
    sendMailSafe({
      to: record.email,
      subject: 'Hemos recibido tu solicitud — Kosmo Key',
      html: wrapKosmoTemplate(
        'Solicitud recibida',
        `<p>Hola <strong>${escapeHtml(record.fullName)}</strong>,</p>
         <p>Hemos recibido tu solicitud para <strong>${escapeHtml(record.serviceIdOrSlug)}</strong>. Nuestro equipo revisará tu mensaje y también puedes agendar directamente tu horario aquí:</p>
         <p style="margin-top:20px;"><a href="${escapeHtml(record.calendlyUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#b0ff32;color:#000000;font-weight:700;text-decoration:none;">Agendar en Calendly</a></p>`
      ),
      text: `Hola ${record.fullName}, hemos recibido tu solicitud para ${record.serviceIdOrSlug}. Agenda aquí: ${record.calendlyUrl}`,
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: record.email,
      subject: `[Kosmo Key] Nueva consulta (${record.serviceIdOrSlug}) de ${record.fullName}`,
      html: wrapKosmoTemplate(
        'Nueva consulta de servicio',
        `<p><strong>Servicio:</strong> ${escapeHtml(record.serviceIdOrSlug)}</p>
         <p><strong>Nombre:</strong> ${escapeHtml(record.fullName)}</p>
         <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
         <p><strong>Mensaje:</strong><br/>${escapeHtml(record.message || '(Sin mensaje adicional)')}</p>`
      ),
      text: `Nueva consulta (${record.serviceIdOrSlug})\nNombre: ${record.fullName}\nEmail: ${record.email}\nMensaje: ${record.message}`,
    }),
  ]);
}

export async function sendCalendlyBookingEmails(params: {
  title: string;
  name: string;
  email: string;
  notes?: string;
  prefilledCalendlyUrl: string;
}): Promise<void> {
  if (!params.email) return;
  await Promise.all([
    sendMailSafe({
      to: params.email,
      subject: `Reserva tu sesión: ${params.title} — Kosmo Key`,
      html: wrapKosmoTemplate(
        'Reserva de sesión',
        `<p>Hola <strong>${escapeHtml(params.name || 'Cliente Kosmo')}</strong>,</p>
         <p>Aquí tienes tu enlace directo para elegir fecha y hora para <strong>${escapeHtml(params.title)}</strong>:</p>
         <p style="margin-top:20px;"><a href="${escapeHtml(params.prefilledCalendlyUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#b0ff32;color:#000000;font-weight:700;text-decoration:none;">Elegir fecha en Calendly</a></p>`
      ),
      text: `Reserva tu sesión (${params.title}): ${params.prefilledCalendlyUrl}`,
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: params.email,
      subject: `[Kosmo Key] Intención de reserva: ${params.title}`,
      html: wrapKosmoTemplate(
        'Nueva intención de reserva',
        `<p><strong>Sesión:</strong> ${escapeHtml(params.title)}</p>
         <p><strong>Nombre:</strong> ${escapeHtml(params.name || '-')}</p>
         <p><strong>Email:</strong> ${escapeHtml(params.email)}</p>
         <p><strong>Notas:</strong> ${escapeHtml(params.notes || '-')}</p>`
      ),
      text: `Intención de reserva (${params.title}): ${params.name} (${params.email})`,
    }),
  ]);
}

export async function sendOrderConfirmationEmails(
  order: OrderRecord
): Promise<void> {
  const itemsRows = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #222;">${i.quantity} × ${escapeHtml(i.title)}</td>
          <td style="padding:8px 0;border-bottom:1px solid #222;text-align:right;font-weight:700;">${i.unitPriceEur * i.quantity}€</td>
        </tr>`
    )
    .join('');

  const itemsText = order.items
    .map((i) => `- ${i.quantity}x ${i.title}: ${i.unitPriceEur * i.quantity}€`)
    .join('\n');

  const tasks: Array<Promise<unknown>> = [];

  if (order.customerEmail) {
    const calendlyCta = order.calendlyNextStepUrl
      ? `<p style="margin-top:20px;"><a href="${escapeHtml(order.calendlyNextStepUrl)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#b0ff32;color:#000000;font-weight:700;text-decoration:none;">Agendar mi sesión en Calendly</a></p>`
      : '';

    tasks.push(
      sendMailSafe({
        to: order.customerEmail,
        subject: `Confirmación de pedido ${order.orderId} — Kosmo Key`,
        html: wrapKosmoTemplate(
          `Pedido confirmado · ${order.orderId}`,
          `<p>Hola${order.customerName ? ` <strong>${escapeHtml(order.customerName)}</strong>` : ''},</p>
           <p>¡Gracias por tu compra en <strong>Kosmo Key</strong>! Hemos recibido tu pago correctamente.</p>
           <table width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;">
             ${itemsRows}
             <tr>
               <td style="padding:12px 0;font-size:16px;font-weight:700;">Total</td>
               <td style="padding:12px 0;text-align:right;font-size:16px;font-weight:700;color:#b0ff32;">${order.totalEur}€</td>
             </tr>
           </table>
           ${calendlyCta}
           <p style="font-size:13px;color:#aaaaaa;">Si tienes cualquier pregunta, responde directamente a este correo o escríbenos a info@kosmokey.es.</p>`
        ),
        text: `Gracias por tu compra en Kosmo Key.\nPedido: ${order.orderId}\n${itemsText}\nTotal: ${order.totalEur}€`,
      })
    );
  }

  tasks.push(
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: order.customerEmail,
      subject: `[Kosmo Key] Nuevo pedido pagado ${order.orderId} (${order.totalEur}€)`,
      html: wrapKosmoTemplate(
        `Nuevo pedido · ${order.orderId}`,
        `<p><strong>Cliente:</strong> ${escapeHtml(order.customerName || '-')}</p>
         <p><strong>Email:</strong> ${escapeHtml(order.customerEmail || '-')}</p>
         <p><strong>Modo:</strong> ${escapeHtml(order.mode)}</p>
         <table width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;">
           ${itemsRows}
           <tr>
             <td style="padding:12px 0;font-size:16px;font-weight:700;">Total</td>
             <td style="padding:12px 0;text-align:right;font-size:16px;font-weight:700;color:#b0ff32;">${order.totalEur}€</td>
           </tr>
         </table>`
      ),
      text: `Nuevo pedido pagado ${order.orderId}\nCliente: ${order.customerName || '-'} (${order.customerEmail || '-'})\n${itemsText}\nTotal: ${order.totalEur}€`,
    })
  );

  await Promise.all(tasks);
}
