import { Context, Next } from 'hono';
import cookie from 'cookie';
import bcrypt from 'bcryptjs';

const SESSION_SECRET = process.env.SESSION_SECRET || 'change-me-in-production';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionToken(password: string): string {
  const timestamp = Date.now().toString();
  const payload = `${password}:${timestamp}`;
  return Buffer.from(payload).toString('base64');
}

export function validateSessionToken(token: string): boolean {
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [password, timestamp] = decoded.split(':');
    const age = Date.now() - parseInt(timestamp);
    const maxAge = 24 * 60 * 60 * 1000;
    return age < maxAge;
  } catch {
    return false;
  }
}

export async function authMiddleware(c: Context, next: Next) {
  const cookieHeader = c.req.header('cookie') || '';
  const cookies = cookie.parse(cookieHeader);
  const sessionToken = cookies['session'];

  if (sessionToken && validateSessionToken(sessionToken)) {
    c.set('authenticated', true);
  } else {
    c.set('authenticated', false);
  }

  await next();
}

export function requireAuth(c: Context, next: Next) {
  if (!c.get('authenticated')) {
    return c.json({ error: 'Authentication required' }, 401);
  }
  return next();
}

export function getSessionCookieName() {
  return 'session';
}

export function getSessionMaxAge() {
  return 24 * 60 * 60;
}
