import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

interface AdminTokenPayload {
  email: string;
  exp: number;
}

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function sign(data: string): string {
  return crypto
    .createHmac('sha256', env.ADMIN_JWT_SECRET)
    .update(data)
    .digest('base64url');
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  if (!env.ADMIN_PASSWORD) {
    return false;
  }
  const normalizedInput = email.trim().toLowerCase();
  const normalizedTarget = env.ADMIN_EMAIL.trim().toLowerCase();
  return (
    safeEqual(normalizedInput, normalizedTarget) &&
    safeEqual(password, env.ADMIN_PASSWORD)
  );
}

export function createAdminToken(email: string): string {
  const payload: AdminTokenPayload = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expected = sign(encoded);
  if (!safeEqual(signature, expected)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as AdminTokenPayload;
    if (!parsed.email || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function requireAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }

  (req as Request & { adminEmail?: string }).adminEmail = payload.email;
  next();
}
