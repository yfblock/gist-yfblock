import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: process.env.DB_TYPE === 'mysql' ? 'mysql' : 'sqlite',
  dbCredentials: {
    url: process.env.DB_URL || './data/snippets.db',
  },
});
