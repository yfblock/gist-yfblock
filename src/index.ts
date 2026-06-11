import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { initDb } from './db/index.js';
import { authMiddleware } from './middleware/auth.js';
import snippets from './routes/snippets.js';
import auth from './routes/auth.js';
import { readFileSync } from 'fs';
import { join } from 'path';

const app = new Hono();

app.use('*', logger());
app.use('*', cors());
app.use('*', authMiddleware);

app.route('/api/snippets', snippets);
app.route('/api/auth', auth);

app.get('/', (c) => {
  const html = readFileSync(join(process.cwd(), 'public', 'index.html'), 'utf-8');
  return c.html(html);
});

app.get('/health', (c) => c.json({ status: 'ok' }));

async function main() {
  const port = parseInt(process.env.PORT || '3000');

  await initDb();

  serve({
    fetch: app.fetch,
    port,
  }, (info) => {
    console.log(`Server running on http://localhost:${info.port}`);
  });
}

main().catch(console.error);
