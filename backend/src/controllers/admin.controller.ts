import type { Request, Response } from 'express';
import {
  createAdminToken,
  verifyAdminCredentials,
} from '../services/auth.service.js';
import {
  getCmsContent,
  getSubmissions,
  resetCmsContent,
  saveCmsContent,
} from '../services/cms.service.js';
import {
  sendTestEmail,
  verifySmtpConnection,
} from '../services/email.service.js';
import {
  getStripeRevenueSummary,
  listAllOrders,
} from '../services/stripe.service.js';
import type { CmsContent } from '../models/cms.types.js';

export function getPublicCmsHandler(_req: Request, res: Response): void {
  res.json(getCmsContent());
}

export function adminLoginHandler(req: Request, res: Response): void {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    res.status(400).json({ error: 'Introduce tu email y contraseña.' });
    return;
  }

  if (!verifyAdminCredentials(email, password)) {
    res.status(401).json({ error: 'Credenciales incorrectas.' });
    return;
  }

  const token = createAdminToken(email);
  res.json({
    token,
    email: email.trim().toLowerCase(),
  });
}

export function adminMeHandler(req: Request, res: Response): void {
  const adminEmail = (req as Request & { adminEmail?: string }).adminEmail;
  res.json({ authenticated: true, email: adminEmail });
}

export function updateCmsHandler(req: Request, res: Response): void {
  const payload = req.body as Partial<CmsContent>;
  if (!payload || typeof payload !== 'object') {
    res.status(400).json({ error: 'Payload CMS inválido.' });
    return;
  }

  const updated = saveCmsContent(payload);
  res.json({
    message: 'Contenido guardado correctamente.',
    cms: updated,
  });
}

export function resetCmsHandler(req: Request, res: Response): void {
  const { section } = (req.body || {}) as { section?: keyof CmsContent };
  const cms = resetCmsContent(section);
  res.json({
    message: section
      ? `Sección "${section}" restaurada a valores por defecto.`
      : 'Todo el contenido restaurado a valores por defecto.',
    cms,
  });
}

export function uploadImageHandler(req: Request, res: Response): void {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'No se ha recibido ninguna imagen.' });
    return;
  }

  res.status(201).json({
    url: `/api/uploads/${file.filename}`,
    filename: file.filename,
    size: file.size,
    mimetype: file.mimetype,
  });
}

export async function getAdminOverviewHandler(
  _req: Request,
  res: Response
): Promise<void> {
  const submissions = getSubmissions();
  const orders = listAllOrders();
  const [smtp, revenue] = await Promise.all([
    verifySmtpConnection(),
    getStripeRevenueSummary(),
  ]);

  res.json({
    submissions,
    orders,
    smtp,
    revenue,
  });
}

export async function getAdminRevenueHandler(
  _req: Request,
  res: Response
): Promise<void> {
  const revenue = await getStripeRevenueSummary();
  res.json(revenue);
}

export async function sendTestEmailHandler(
  req: Request,
  res: Response
): Promise<void> {
  const { to } = (req.body || {}) as { to?: string };
  const result = await sendTestEmail(to);
  if (!result.sent) {
    res.status(500).json({
      error: result.error || 'No se pudo enviar el correo de prueba.',
    });
    return;
  }
  res.json({
    message: 'Correo de prueba enviado correctamente.',
    messageId: result.messageId,
  });
}
