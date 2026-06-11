import { Hono } from 'hono';
import cookie from 'cookie';
import { hashPassword, verifyPassword, createSessionToken, getSessionCookieName, getSessionMaxAge } from '../middleware/auth.js';

const auth = new Hono();

auth.post('/login', async (c) => {
  const { password } = await c.req.json();

  if (!password) {
    return c.json({ error: 'Password is required' }, 400);
  }

  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminPasswordHash) {
    return c.json({ error: 'Admin password not configured' }, 500);
  }

  const isValid = await verifyPassword(password, adminPasswordHash);
  if (!isValid) {
    return c.json({ error: 'Invalid password' }, 401);
  }

  const token = createSessionToken(password);
  const cookieHeader = cookie.serialize(getSessionCookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: getSessionMaxAge(),
    path: '/',
  });

  c.header('Set-Cookie', cookieHeader);
  return c.json({ message: 'Login successful' });
});

auth.post('/logout', async (c) => {
  const cookieHeader = cookie.serialize(getSessionCookieName(), '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });

  c.header('Set-Cookie', cookieHeader);
  return c.json({ message: 'Logout successful' });
});

auth.get('/status', async (c) => {
  const authenticated = (c as any).get('authenticated') || false;
  return c.json({ authenticated });
});

auth.post('/setup', async (c) => {
  const { password } = await c.req.json();

  if (!password) {
    return c.json({ error: 'Password is required' }, 400);
  }

  if (process.env.ADMIN_PASSWORD_HASH) {
    return c.json({ error: 'Admin password already configured' }, 400);
  }

  const hash = await hashPassword(password);
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);

  return c.json({
    message: 'Password hash generated. Set ADMIN_PASSWORD_HASH environment variable.',
    hash,
  });
});

export default auth;
