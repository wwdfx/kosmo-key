import fs from 'node:fs';
import path from 'node:path';
import nodemailer, { type Transporter } from 'nodemailer';
import {
  AccountApi,
  Configuration,
  SendApi,
  type V1SendAttachment,
  type V1SendRequest,
} from 'hostinger-mail-api-sdk';
import {
  env,
  isHostingerMailApiConfigured,
  isSmtpConfigured,
} from '../config/env.js';
import type { OrderRecord } from '../models/catalog.types.js';

const LOGO_CID = 'kosmokey-logo';
let cachedLogoBase64: string | null | undefined;

function getLogoBase64(): string | null {
  if (cachedLogoBase64 !== undefined) return cachedLogoBase64;
  const candidates = [
    path.resolve(process.cwd(), 'assets/kosmokey-logo.png'),
    path.resolve(process.cwd(), 'backend/assets/kosmokey-logo.png'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      cachedLogoBase64 = fs.readFileSync(candidate).toString('base64');
      return cachedLogoBase64;
    }
  }
  cachedLogoBase64 = null;
  return null;
}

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

const FONT_NUNITO_EXPANDED = `font-family:'Nunito Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-variation-settings:'YTLC' 500,'wdth' 125;font-stretch:125%;letter-spacing:0.05em;`;
const FONT_REDHAT = `font-family:'Red Hat Display','Nunito Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;letter-spacing:0.03em;`;

function kosmoPillButton(label: string, href: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:28px auto 8px auto;">
    <tr>
      <td align="center" bgcolor="#112107" style="background:linear-gradient(135deg,#182f0a 0%,#0b1505 55%,#142808 100%);border:1px solid rgba(176,255,50,0.55);border-radius:999px;box-shadow:0 6px 22px rgba(0,0,0,0.55);">
        <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 34px;${FONT_NUNITO_EXPANDED}font-size:13px;font-weight:400;text-transform:uppercase;color:#b0ff32;text-decoration:none;white-space:nowrap;">
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>`;
}

function kosmoQuoteCard(label: string, contentHtml: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0;background-color:#0e0e0e;border:1px solid #1f1f1f;border-left:2px solid #b0ff32;border-radius:12px;">
    <tr>
      <td style="padding:18px 22px;">
        <div style="${FONT_NUNITO_EXPANDED}font-size:11px;font-weight:700;text-transform:uppercase;color:#b0ff32;margin-bottom:8px;">
          ${escapeHtml(label)}
        </div>
        <div style="${FONT_REDHAT}font-size:14px;line-height:1.75;color:#eaeaea;">
          ${contentHtml}
        </div>
      </td>
    </tr>
  </table>`;
}

function wrapKosmoTemplate(params: {
  eyebrow: string;
  headline: string;
  preheader: string;
  bodyHtml: string;
}): string {
  const { eyebrow, headline, preheader, bodyHtml } = params;
  const hasLogo = Boolean(getLogoBase64());
  const logoHtml = hasLogo
    ? `<img src="cid:${LOGO_CID}" width="236" height="42" alt="Kosmo Key" style="display:block;margin:0 auto;border:0;outline:none;text-decoration:none;width:236px;max-width:100%;height:auto;" />`
    : `<div style="${FONT_NUNITO_EXPANDED}font-size:21px;font-weight:700;letter-spacing:0.28em;text-transform:uppercase;color:#ffffff;">KOSM<span style="color:#b0ff32;">O</span> KEY</div>`;

  return `<!doctype html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <title>${escapeHtml(headline)} — Kosmo Key</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wdth,wght,YTLC@0,6..12,75..125,200..1000,440..540;1,6..12,75..125,200..1000,440..540&family=Red+Hat+Display:ital,wght@0,300..900;1,300..900&display=swap" rel="stylesheet" />
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wdth,wght,YTLC@0,6..12,75..125,200..1000,440..540;1,6..12,75..125,200..1000,440..540&family=Red+Hat+Display:ital,wght@0,300..900;1,300..900&display=swap');
      :root { color-scheme: dark; supported-color-schemes: dark; }
      body, table, td { margin: 0; padding: 0; }
      .kk-expanded {
        font-family: 'Nunito Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif !important;
        font-variation-settings: "YTLC" 500, "wdth" 125 !important;
        font-stretch: 125% !important;
        letter-spacing: 0.05em !important;
      }
      .kk-redhat {
        font-family: 'Red Hat Display', 'Nunito Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif !important;
        font-variation-settings: normal !important;
        font-stretch: 100% !important;
      }
      @media only screen and (max-width: 620px) {
        .kk-shell { padding: 16px 10px !important; }
        .kk-pad { padding: 28px 22px !important; }
        .kk-title { font-size: 19px !important; }
      }
    </style>
  </head>
  <body bgcolor="#000000" class="kk-expanded" style="margin:0;padding:0;background-color:#000000;color:#ffffff;${FONT_NUNITO_EXPANDED}-webkit-font-smoothing:antialiased;">
    <!-- Hidden Inbox Preheader -->
    <div style="display:none;font-size:1px;color:#000000;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
      ${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" class="kk-shell" style="background-color:#000000;padding:36px 16px;">
      <tr>
        <td align="center">
          <!-- Main Kosmo Key Container -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;background-color:#080808;border:1px solid #222222;border-radius:24px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.85);">
            <!-- Top Organic Moss Banner & Logo -->
            <tr>
              <td align="center" bgcolor="#091205" style="background:radial-gradient(ellipse at top,#1c380c 0%,#0b1506 52%,#080808 100%);padding:40px 32px 32px 32px;border-bottom:1px solid #1d2914;">
                <a href="https://kosmokey.es" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-block;">
                  ${logoHtml}
                </a>
                <div style="width:44px;height:1px;background-color:#b0ff32;opacity:0.55;margin:20px auto 16px auto;"></div>
                <div class="kk-expanded" style="${FONT_NUNITO_EXPANDED}font-size:11px;font-weight:700;text-transform:uppercase;color:#b0ff32;">
                  ${escapeHtml(eyebrow)}
                </div>
                <h1 class="kk-title kk-expanded" style="margin:12px 0 0 0;${FONT_NUNITO_EXPANDED}font-size:22px;font-weight:700;line-height:1.4;text-transform:uppercase;color:#ffffff;">
                  ${escapeHtml(headline)}
                </h1>
              </td>
            </tr>

            <!-- Main Body -->
            <tr>
              <td class="kk-pad kk-expanded" style="padding:36px 40px 34px 40px;${FONT_NUNITO_EXPANDED}font-size:15px;line-height:1.85;color:#e8e8e8;background-color:#080808;">
                ${bodyHtml}
              </td>
            </tr>

            <!-- Quick Navigation Strip -->
            <tr>
              <td align="center" style="padding:18px 24px;background-color:#050505;border-top:1px solid #1a1a1a;border-bottom:1px solid #1a1a1a;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                  <tr>
                    <td style="padding:0 10px;">
                      <a href="https://kosmokey.es/servicios" class="kk-expanded" style="${FONT_NUNITO_EXPANDED}font-size:10px;text-transform:uppercase;color:#bdbdbd;text-decoration:none;">Servicios</a>
                    </td>
                    <td style="color:#3a3a3a;font-size:10px;">·</td>
                    <td style="padding:0 10px;">
                      <a href="https://kosmokey.es/terapias" class="kk-expanded" style="${FONT_NUNITO_EXPANDED}font-size:10px;text-transform:uppercase;color:#bdbdbd;text-decoration:none;">Terapias</a>
                    </td>
                    <td style="color:#3a3a3a;font-size:10px;">·</td>
                    <td style="padding:0 10px;">
                      <a href="https://kosmokey.es/programas" class="kk-expanded" style="${FONT_NUNITO_EXPANDED}font-size:10px;text-transform:uppercase;color:#bdbdbd;text-decoration:none;">Programas</a>
                    </td>
                    <td style="color:#3a3a3a;font-size:10px;">·</td>
                    <td style="padding:0 10px;">
                      <a href="https://kosmokey.es/productos" class="kk-expanded" style="${FONT_NUNITO_EXPANDED}font-size:10px;text-transform:uppercase;color:#bdbdbd;text-decoration:none;">Productos</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer matching Kosmo Key Website -->
            <tr>
              <td align="center" style="padding:28px 32px 32px 32px;background-color:#000000;${FONT_REDHAT}font-size:12px;line-height:1.8;color:#8a8a8a;">
                <div class="kk-redhat" style="${FONT_REDHAT}font-size:12px;color:#ffffff;margin-bottom:8px;">
                  Un ecosistema de desarrollo humano
                </div>
                <div class="kk-redhat" style="margin-bottom:10px;">
                  <a href="https://wa.me/+34640205150" style="${FONT_REDHAT}color:#b0ff32;text-decoration:none;">WhatsApp</a>
                  &nbsp;&nbsp;·&nbsp;&nbsp;
                  <a href="mailto:info@kosmokey.es" style="${FONT_REDHAT}color:#b0ff32;text-decoration:none;">info@kosmokey.es</a>
                  &nbsp;&nbsp;·&nbsp;&nbsp;
                  <a href="https://www.instagram.com/kosmokey.collective" style="${FONT_REDHAT}color:#b0ff32;text-decoration:none;">Instagram</a>
                </div>
                <div style="font-size:11px;color:#5c5c5c;">
                  © ${new Date().getFullYear()} Kosmo Key · <a href="https://kosmokey.es" style="color:#7c7c7c;text-decoration:none;">kosmokey.es</a>
                </div>
              </td>
            </tr>
          </table>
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
}): Promise<{
  sent: boolean;
  messageId?: string;
  provider?: string;
  error?: string;
}> {
  const logoBase64 = getLogoBase64();

  // 1. Preferred: Hostinger Mail API SDK
  if (isHostingerMailApiConfigured) {
    try {
      const cfg = getHostingerConfig()!;
      const mailbox = await resolveHostingerMailbox();
      if (!mailbox) {
        throw new Error('No managed Hostinger mailbox found for this API key.');
      }
      const sendApi = new SendApi(cfg);
      const attachments: V1SendAttachment[] | undefined = logoBase64
        ? [
            {
              filename: 'kosmokey-logo.png',
              content: logoBase64,
              contentType: 'image/png',
              cid: LOGO_CID,
              encoding: 'base64',
            },
          ]
        : undefined;
      const payload = {
        to: [options.to],
        displayName: env.HOSTINGER_MAIL_DISPLAY_NAME,
        subject: options.subject,
        text: options.text,
        html: options.html,
        ...(attachments ? { attachments } : {}),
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
      attachments: logoBase64
        ? [
            {
              filename: 'kosmokey-logo.png',
              content: Buffer.from(logoBase64, 'base64'),
              contentType: 'image/png',
              cid: LOGO_CID,
            },
          ]
        : undefined,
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
    subject: 'Kosmo Key — Correo de prueba verificado',
    html: wrapKosmoTemplate({
      eyebrow: 'Sistema de Correo Activo',
      headline: 'Conexión Verificada',
      preheader: 'Los correos estilizados de Kosmo Key están activos y listos.',
      bodyHtml: `<p style="margin:0 0 16px 0;">¡Hola!</p>
        <p style="margin:0 0 16px 0;">Este correo confirma que el envío automático de <strong style="color:#ffffff;">Kosmo Key</strong> está funcionando con el diseño oficial de la marca.</p>
        ${kosmoQuoteCard(
          'Detalles del envío',
          `<strong>Proveedor:</strong> ${escapeHtml(modeLabel)}<br/>
           <strong>Buzón emisor:</strong> ${escapeHtml(env.ADMIN_NOTIFY_EMAIL)}<br/>
           <strong>Eventos activos:</strong> Pedidos Stripe, Newsletter, Lista de espera Experiencias y Consultas.`
        )}
        ${kosmoPillButton('Abrir Panel Admin', 'https://kosmokey.es/admin')}`,
    }),
    text: `Kosmo Key: prueba de envío de correo correcta vía ${modeLabel}.`,
  });
}

export async function sendNewsletterEmails(subscriberEmail: string): Promise<void> {
  await Promise.all([
    sendMailSafe({
      to: subscriberEmail,
      subject: 'Bienvenido/a al ecosistema Kosmo Key',
      html: wrapKosmoTemplate({
        eyebrow: 'Newsletter Kosmo Key',
        headline: 'Vuelve al lugar donde todo comienza',
        preheader: 'Gracias por unirte a nuestra newsletter. Muy pronto recibirás novedades.',
        bodyHtml: `<p style="margin:0 0 16px 0;">¡Hola!</p>
          <p style="margin:0 0 16px 0;">Gracias por sumarte a la comunidad de <strong style="color:#ffffff;">Kosmo Key</strong>.</p>
          ${kosmoQuoteCard(
            'Nuestro propósito',
            'Un ecosistema de desarrollo humano que reúne profesionales, experiencias, conocimientos, productos y espacios para ampliar nuestra forma de comprender y vivir la vida.'
          )}
          <p style="margin:0 0 8px 0;">Serás de las primeras personas en descubrir nuestros próximos programas, terapias, lanzamientos de kits y experiencias presenciales.</p>
          ${kosmoPillButton('Conoce el programa', 'https://kosmokey.es/programas')}`,
      }),
      text: 'Gracias por unirte a la newsletter de Kosmo Key. Te mantendremos al tanto de cada novedad en https://kosmokey.es.',
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: subscriberEmail,
      subject: `[Kosmo Key] Nueva suscripción newsletter: ${subscriberEmail}`,
      html: wrapKosmoTemplate({
        eyebrow: 'Notificación Interna',
        headline: 'Nueva Suscripción',
        preheader: `${subscriberEmail} se ha unido a la newsletter.`,
        bodyHtml: `<p style="margin:0 0 14px 0;">Una nueva persona se ha unido a la newsletter de Kosmo Key:</p>
          ${kosmoQuoteCard('Suscriptor', `<strong>Email:</strong> ${escapeHtml(subscriberEmail)}`)}
          ${kosmoPillButton('Ver en Admin', 'https://kosmokey.es/admin')}`,
      }),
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
      html: wrapKosmoTemplate({
        eyebrow: 'Experiencias · Lista Prioritaria',
        headline: 'Algo nuevo está tomando forma',
        preheader: 'Hemos guardado tu lugar prioritario para las próximas Experiencias Kosmo Key.',
        bodyHtml: `<p style="margin:0 0 16px 0;">¡Hola!</p>
          <p style="margin:0 0 16px 0;">Hemos registrado tu email en nuestra lista prioritaria de <strong style="color:#ffffff;">Experiencias Kosmo Key</strong>.</p>
          ${kosmoQuoteCard(
            'Acceso anticipado',
            'Estamos preparando nuevas experiencias para explorar, aprender, conectar y ampliar nuestra forma de vivir la vida. Te avisaremos en primicia antes de la apertura pública.'
          )}
          ${kosmoPillButton('Descubrir Kosmo Key', 'https://kosmokey.es')}`,
      }),
      text: 'Hemos registrado tu correo en la lista prioritaria de Experiencias Kosmo Key. Te avisaremos en primicia.',
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: email,
      subject: `[Kosmo Key] Lista de espera Experiencias: ${email}`,
      html: wrapKosmoTemplate({
        eyebrow: 'Notificación Interna',
        headline: 'Nuevo Registro · Experiencias',
        preheader: `${email} se apuntó a la lista de Experiencias.`,
        bodyHtml: `${kosmoQuoteCard(
          'Datos del registro',
          `<strong>Nombre:</strong> ${escapeHtml(fullName)}<br/><strong>Email:</strong> ${escapeHtml(email)}`
        )}
        ${kosmoPillButton('Ver en Admin', 'https://kosmokey.es/admin')}`,
      }),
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
      html: wrapKosmoTemplate({
        eyebrow: 'Servicios Kosmo Key',
        headline: 'Solicitud Recibida',
        preheader: `Hemos recibido tu solicitud para ${record.serviceIdOrSlug}.`,
        bodyHtml: `<p style="margin:0 0 16px 0;">Hola <strong style="color:#ffffff;">${escapeHtml(record.fullName)}</strong>,</p>
          <p style="margin:0 0 16px 0;">Gracias por ponerte en contacto con nosotros. Hemos recibido tu interés en <strong style="color:#b0ff32;">${escapeHtml(record.serviceIdOrSlug)}</strong>.</p>
          <p style="margin:0 0 12px 0;">Puedes elegir directamente el día y la hora que mejor te venga para hablar sobre tu proyecto:</p>
          ${kosmoPillButton('Agendar en Calendly', record.calendlyUrl)}`,
      }),
      text: `Hola ${record.fullName}, hemos recibido tu solicitud para ${record.serviceIdOrSlug}. Agenda aquí: ${record.calendlyUrl}`,
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: record.email,
      subject: `[Kosmo Key] Nueva consulta (${record.serviceIdOrSlug}) de ${record.fullName}`,
      html: wrapKosmoTemplate({
        eyebrow: 'Nuevo Lead · Servicios',
        headline: record.serviceIdOrSlug,
        preheader: `Consulta de ${record.fullName} (${record.email}).`,
        bodyHtml: `${kosmoQuoteCard(
          'Detalles de la consulta',
          `<strong>Nombre:</strong> ${escapeHtml(record.fullName)}<br/>
           <strong>Email:</strong> ${escapeHtml(record.email)}<br/>
           <strong>Servicio:</strong> ${escapeHtml(record.serviceIdOrSlug)}<br/>
           <strong>Mensaje:</strong> ${escapeHtml(record.message || '(Sin mensaje adicional)')}`
        )}
        ${kosmoPillButton('Ver en Admin', 'https://kosmokey.es/admin')}`,
      }),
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
      html: wrapKosmoTemplate({
        eyebrow: 'Reserva de Sesión',
        headline: params.title,
        preheader: `Tu enlace directo de Calendly para ${params.title}.`,
        bodyHtml: `<p style="margin:0 0 16px 0;">Hola <strong style="color:#ffffff;">${escapeHtml(params.name || 'Cliente Kosmo')}</strong>,</p>
          <p style="margin:0 0 16px 0;">Aquí tienes tu enlace directo para elegir fecha y hora para tu sesión de <strong style="color:#b0ff32;">${escapeHtml(params.title)}</strong>:</p>
          ${kosmoPillButton('Elegir fecha en Calendly', params.prefilledCalendlyUrl)}`,
      }),
      text: `Reserva tu sesión (${params.title}): ${params.prefilledCalendlyUrl}`,
    }),
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: params.email,
      subject: `[Kosmo Key] Intención de reserva: ${params.title}`,
      html: wrapKosmoTemplate({
        eyebrow: 'Notificación Interna',
        headline: 'Nueva Intención de Reserva',
        preheader: `${params.name} (${params.email}) quiere reservar ${params.title}.`,
        bodyHtml: `${kosmoQuoteCard(
          'Datos de reserva',
          `<strong>Sesión:</strong> ${escapeHtml(params.title)}<br/>
           <strong>Nombre:</strong> ${escapeHtml(params.name || '-')}<br/>
           <strong>Email:</strong> ${escapeHtml(params.email)}<br/>
           <strong>Notas:</strong> ${escapeHtml(params.notes || '-')}`
        )}`,
      }),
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
          <td style="padding:12px 0;border-bottom:1px solid #1e1e1e;font-family:'Red Hat Display',Arial,sans-serif;font-size:14px;color:#ffffff;">
            <span style="color:#b0ff32;font-weight:700;">${i.quantity} ×</span> ${escapeHtml(i.title)}
          </td>
          <td align="right" style="padding:12px 0;border-bottom:1px solid #1e1e1e;font-family:'Nunito Sans',Arial,sans-serif;font-size:14px;font-weight:700;color:#ffffff;white-space:nowrap;">
            ${i.unitPriceEur * i.quantity}€
          </td>
        </tr>`
    )
    .join('');

  const receiptTable = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0;background-color:#0e0e0e;border:1px solid #222222;border-radius:16px;">
    <tr>
      <td style="padding:20px 24px;">
        <div style="font-family:'Nunito Sans',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#b0ff32;margin-bottom:10px;">
          Resumen del pedido · ${escapeHtml(order.orderId)}
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${itemsRows}
          <tr>
            <td style="padding:14px 0 4px 0;font-family:'Red Hat Display',Arial,sans-serif;font-size:13px;color:#999999;">Envío</td>
            <td align="right" style="padding:14px 0 4px 0;font-family:'Red Hat Display',Arial,sans-serif;font-size:13px;color:#999999;">Incluido</td>
          </tr>
          <tr>
            <td style="padding:10px 0 0 0;font-family:'Nunito Sans',Arial,sans-serif;font-size:16px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#ffffff;">Total pagado</td>
            <td align="right" style="padding:10px 0 0 0;font-family:'Nunito Sans',Arial,sans-serif;font-size:19px;font-weight:700;color:#b0ff32;">${order.totalEur}€</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;

  const itemsText = order.items
    .map((i) => `- ${i.quantity}x ${i.title}: ${i.unitPriceEur * i.quantity}€`)
    .join('\n');

  const tasks: Array<Promise<unknown>> = [];

  if (order.customerEmail) {
    const ctaHtml = order.calendlyNextStepUrl
      ? kosmoPillButton('Agendar mi sesión en Calendly', order.calendlyNextStepUrl)
      : kosmoPillButton('Explorar Kosmo Key', 'https://kosmokey.es');

    tasks.push(
      sendMailSafe({
        to: order.customerEmail,
        subject: `Confirmación de pedido ${order.orderId} — Kosmo Key`,
        html: wrapKosmoTemplate({
          eyebrow: 'Pedido Confirmado',
          headline: 'Gracias por tu compra',
          preheader: `Hemos recibido tu pedido ${order.orderId} por ${order.totalEur}€.`,
          bodyHtml: `<p style="margin:0 0 14px 0;">Hola${order.customerName ? ` <strong style="color:#ffffff;">${escapeHtml(order.customerName)}</strong>` : ''},</p>
            <p style="margin:0 0 10px 0;">Hemos confirmado tu pago correctamente. Gracias por confiar en <strong style="color:#ffffff;">Kosmo Key</strong> para acompañar tu proceso.</p>
            ${receiptTable}
            ${ctaHtml}
            <p style="margin:18px 0 0 0;font-size:13px;color:#9a9a9a;text-align:center;">Si necesitas cualquier ayuda con tu pedido, responde directamente a este correo o escríbenos a info@kosmokey.es.</p>`,
        }),
        text: `Gracias por tu compra en Kosmo Key.\nPedido: ${order.orderId}\n${itemsText}\nTotal: ${order.totalEur}€`,
      })
    );
  }

  tasks.push(
    sendMailSafe({
      to: env.ADMIN_NOTIFY_EMAIL,
      replyTo: order.customerEmail,
      subject: `[Kosmo Key] Nuevo pedido pagado ${order.orderId} (${order.totalEur}€)`,
      html: wrapKosmoTemplate({
        eyebrow: 'Venta Confirmada · Stripe',
        headline: `Pedido ${order.orderId}`,
        preheader: `Nuevo pedido de ${order.totalEur}€ de ${order.customerEmail || 'cliente'}.`,
        bodyHtml: `${kosmoQuoteCard(
          'Datos del cliente',
          `<strong>Cliente:</strong> ${escapeHtml(order.customerName || '-')}<br/>
           <strong>Email:</strong> ${escapeHtml(order.customerEmail || '-')}<br/>
           <strong>Modo Stripe:</strong> ${escapeHtml(order.mode)}`
        )}
        ${receiptTable}
        ${kosmoPillButton('Ver pedidos en Admin', 'https://kosmokey.es/admin')}`,
      }),
      text: `Nuevo pedido pagado ${order.orderId}\nCliente: ${order.customerName || '-'} (${order.customerEmail || '-'})\n${itemsText}\nTotal: ${order.totalEur}€`,
    })
  );

  await Promise.all(tasks);
}

export async function sendCourseEnrollmentEmail(params: {
  toEmail: string;
  courseTitle: string;
  courseSlug: string;
  instructorName: string;
}): Promise<void> {
  const courseUrl = `https://kosmokey.es/cursos/${encodeURIComponent(params.courseSlug)}/aprender`;
  await sendMailSafe({
    to: params.toEmail,
    subject: `Tu acceso al curso: ${params.courseTitle} — Kosmo Key`,
    html: wrapKosmoTemplate({
      eyebrow: 'Acceso al Curso Activado',
      headline: params.courseTitle,
      preheader: `Ya tienes acceso completo al curso "${params.courseTitle}" en Kosmo Key.`,
      bodyHtml: `<p style="margin:0 0 16px 0;">¡Bienvenido/a!</p>
        <p style="margin:0 0 16px 0;">Tu acceso al curso <strong style="color:#ffffff;">${escapeHtml(params.courseTitle)}</strong> (${escapeHtml(params.instructorName)}) ya está activo para <strong style="color:#b0ff32;">${escapeHtml(params.toEmail)}</strong>.</p>
        ${kosmoQuoteCard(
          'Cómo entrar por primera vez',
          'Haz clic en el botón de abajo y crea tu contraseña (o inicia sesión si ya tienes cuenta) usando exactamente este mismo correo electrónico.'
        )}
        ${kosmoPillButton('Empezar el curso', courseUrl)}`,
    }),
    text: `Tu acceso al curso "${params.courseTitle}" en Kosmo Key ya está activo. Entra aquí usando ${params.toEmail}: ${courseUrl}`,
  });
}
