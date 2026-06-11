import { Hono } from 'hono';
import { getAllSnippets, getSnippetById, createSnippet, updateSnippet, deleteSnippet } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';

const snippets = new Hono();

snippets.get('/', async (c) => {
  const search = c.req.query('search');
  const results = await getAllSnippets(search || undefined);
  return c.json(results);
});

snippets.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id') || '0');
  const result = await getSnippetById(id);

  if (!result) {
    return c.json({ error: 'Snippet not found' }, 404);
  }

  return c.json(result);
});

snippets.post('/', requireAuth, async (c) => {
  const body = await c.req.json();

  const { title, description, code, language } = body;
  if (!title || !code || !language) {
    return c.json({ error: 'Title, code, and language are required' }, 400);
  }

  const result = await createSnippet({
    title,
    description: description || '',
    code,
    language,
  });

  return c.json(result, 201);
});

snippets.put('/:id', requireAuth, async (c) => {
  const id = parseInt(c.req.param('id') || '0');
  const body = await c.req.json();

  const { title, description, code, language } = body;
  if (!title || !code || !language) {
    return c.json({ error: 'Title, code, and language are required' }, 400);
  }

  const result = await updateSnippet(id, {
    title,
    description: description || '',
    code,
    language,
  });

  if (!result) {
    return c.json({ error: 'Snippet not found' }, 404);
  }

  return c.json(result);
});

snippets.delete('/:id', requireAuth, async (c) => {
  const id = parseInt(c.req.param('id') || '0');

  const success = await deleteSnippet(id);
  if (!success) {
    return c.json({ error: 'Snippet not found' }, 404);
  }

  return c.json({ message: 'Snippet deleted' });
});

export default snippets;
