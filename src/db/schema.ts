import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { mysqlTable, varchar, text as mysqlText, int } from 'drizzle-orm/mysql-core';

export const snippetsSqlite = sqliteTable('snippets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  code: text('code').notNull(),
  language: text('language').notNull(),
  createdAt: integer('created_at', { mode: 'number' }).notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
  updatedAt: integer('updated_at', { mode: 'number' }).notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});

export const snippetsMysql = mysqlTable('snippets', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 255 }).notNull(),
  description: mysqlText('description').notNull().default(''),
  code: mysqlText('code').notNull(),
  language: varchar('language', { length: 50 }).notNull(),
  createdAt: int('created_at').notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
  updatedAt: int('updated_at').notNull().$defaultFn(() => Math.floor(Date.now() / 1000)),
});
