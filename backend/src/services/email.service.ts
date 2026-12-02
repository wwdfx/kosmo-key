import nodemailer, { type Transporter } from 'nodemailer';
import { env, isSmtpConfigured } from '../config/env.js';
import type { OrderRecord } from '../models/catalog.types.js';

let transporter: Transporter | null = null;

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
}): Promise<{ sent: boolean; messageId?: string; error?: string }> {
  const client = getTransporter();
  if (!client) {
    console.log(
      `[email.service] SMTP not configured. Would send "${options.subject}" to ${options.to}`
    );
    return { sent: false, error: 'SMTP is not configured.' };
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
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP send failed';
    console.error(`[email.service] Failed to send email to ${options.to}:`, message);
    return { sent: false, error: message };
  }
}

export async function verifySmtpConnection(): Promise<{
  configured: boolean;
  connected: boolean;
  host: string;
  port: number;
  user: string;
  error?: string;
}> {
  const client = getTransporter();
  if (!client) {
    return {
      configured: false,
      connected: false,
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
      error: 'SMTP credentials are not configured.',
    };
  }
  try {
    await client.verify();
    return {
      configured: true,
      connected: true,
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
      error: err instanceof Error ? err.message : 'SMTP verify failed',
    };
  }
}

export async function sendTestEmail(toEmail?: string) {
  const target = (toEmail || env.ADMIN_NOTIFY_EMAIL).trim();
  return sendMailSafe({
    to: target,
    subject: 'Kosmo Key — Prueba de conexión SMTP',
    html: wrapKosmoTemplate(
      'Conexión SMTP verificada',
      `<p>¡Hola!</p>
       <p>Este es un correo de verificación enviado desde el panel de administración de <strong>Kosmo Key</strong> usando <code>${escapeHtml(env.SMTP_USER)}</code> (${escapeHtml(env.SMTP_HOST)}:${env.SMTP_PORT}).</p>
       <p>Las notificaciones de pedidos, reservas, newsletter y lista de espera están activas.</p>`
    ),
    text: `Kosmo Key: prueba de conexión SMTP correcta desde ${env.SMTP_USER}.`,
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
