import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { verifyAdminToken } from './auth.service.js';

interface StudentTokenPayload {
  email: string;
  role: 'student';
  exp: number;
}

const STUDENT_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signStudent(data: string): string {
  return crypto
    .createHmac('sha256', `${env.ADMIN_JWT_SECRET}:student`)
    .update(data)
    .digest('base64url');
}

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return safeEqual(derived, expectedHash);
}

export function createStudentToken(email: string): string {
  const payload: StudentTokenPayload = {
    email: email.trim().toLowerCase(),
    role: 'student',
    exp: Date.now() + STUDENT_TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  return `${encoded}.${signStudent(encoded)}`;
}

export function verifyStudentToken(token: string): StudentTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!safeEqual(signature, signStudent(encoded))) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as StudentTokenPayload;
    if (
      !parsed.email ||
      parsed.role !== 'student' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface LmsAuthRequest extends Request {
  studentEmail?: string;
  isAdminPreview?: boolean;
}

/**
 * Accepts EITHER a valid student bearer token OR a valid admin bearer token
 * (so admins can preview paid lessons seamlessly).
 */
export function requireStudentOrAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Inicia sesión para acceder al curso.' });
    return;
  }

  const student = verifyStudentToken(token);
  if (student) {
    (req as LmsAuthRequest).studentEmail = student.email;
    (req as LmsAuthRequest).isAdminPreview = false;
    next();
    return;
  }

  const admin = verifyAdminToken(token);
  if (admin) {
    (req as LmsAuthRequest).studentEmail = admin.email;
    (req as LmsAuthRequest).isAdminPreview = true;
    next();
    return;
  }

  res.status(401).json({ error: 'Sesión inválida o expirada.' });
}

/**
 * Optional auth middleware for public syllabus views that also show enrollment status if signed in.
 */
export function optionalStudentOrAdminAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (token) {
    const student = verifyStudentToken(token);
    if (student) {
      (req as LmsAuthRequest).studentEmail = student.email;
      (req as LmsAuthRequest).isAdminPreview = false;
    } else {
      const admin = verifyAdminToken(token);
      if (admin) {
        (req as LmsAuthRequest).studentEmail = admin.email;
        (req as LmsAuthRequest).isAdminPreview = true;
      }
    }
  }
  next();
}
