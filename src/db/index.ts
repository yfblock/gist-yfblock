import { drizzle as drizzleSqlite } from 'drizzle-orm/libsql';
import { drizzle as drizzleMysql } from 'drizzle-orm/mysql2';
import { createClient } from '@libsql/client';
import mysql from 'mysql2/promise';
import { snippetsSqlite, snippetsMysql } from './schema.js';
import { eq, like, or, desc } from 'drizzle-orm';

export type DbType = 'sqlite' | 'mysql';

export interface DbConfig {
  type: DbType;
  url: string;
}

export interface Snippet {
  id: number;
  title: string;
  description: string;
  code: string;
  language: string;
  createdAt: number;
  updatedAt: number;
}

let sqliteDb: ReturnType<typeof drizzleSqlite> | null = null;
let mysqlDb: ReturnType<typeof drizzleMysql> | null = null;
let currentType: DbType = 'sqlite';

export function getDbConfig(): DbConfig {
  const type = (process.env.DB_TYPE || 'sqlite') as DbType;
  const url = process.env.DB_URL || './data/snippets.db';
  return { type, url };
}

export async function initDb(config?: DbConfig) {
  const { type, url } = config || getDbConfig();
  currentType = type;

  if (type === 'sqlite') {
    const client = createClient({ url: `file:${url}` });
    sqliteDb = drizzleSqlite(client);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS snippets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        code TEXT NOT NULL,
        language TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `);
  } else {
    const connection = await mysql.createConnection(url);
    mysqlDb = drizzleMysql(connection);
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS snippets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        code TEXT NOT NULL,
        language VARCHAR(50) NOT NULL,
        created_at INT NOT NULL,
        updated_at INT NOT NULL
      )
    `);
  }
}

export async function getAllSnippets(search?: string): Promise<Snippet[]> {
  if (currentType === 'sqlite' && sqliteDb) {
    const table = snippetsSqlite;
    if (search) {
      const searchPattern = `%${search}%`;
      return await sqliteDb.select().from(table).where(
        or(
          like(table.title, searchPattern),
          like(table.description, searchPattern),
          like(table.code, searchPattern)
        )
      ).orderBy(desc(table.createdAt));
    } else {
      return await sqliteDb.select().from(table).orderBy(desc(table.createdAt));
    }
  } else if (mysqlDb) {
    const table = snippetsMysql;
    if (search) {
      const searchPattern = `%${search}%`;
      return await mysqlDb.select().from(table).where(
        or(
          like(table.title, searchPattern),
          like(table.description, searchPattern),
          like(table.code, searchPattern)
        )
      ).orderBy(desc(table.createdAt));
    } else {
      return await mysqlDb.select().from(table).orderBy(desc(table.createdAt));
    }
  }
  throw new Error('Database not initialized');
}

export async function getSnippetById(id: number): Promise<Snippet | null> {
  if (currentType === 'sqlite' && sqliteDb) {
    const table = snippetsSqlite;
    const results = await sqliteDb.select().from(table).where(eq(table.id, id)).limit(1);
    return results.length > 0 ? results[0] : null;
  } else if (mysqlDb) {
    const table = snippetsMysql;
    const results = await mysqlDb.select().from(table).where(eq(table.id, id)).limit(1);
    return results.length > 0 ? results[0] : null;
  }
  throw new Error('Database not initialized');
}

export async function createSnippet(data: { title: string; description: string; code: string; language: string }): Promise<Snippet> {
  const now = Math.floor(Date.now() / 1000);
  const snippetData = {
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  if (currentType === 'sqlite' && sqliteDb) {
    const table = snippetsSqlite;
    const result = await sqliteDb.insert(table).values(snippetData).returning();
    return result[0];
  } else if (mysqlDb) {
    const table = snippetsMysql;
    await mysqlDb.insert(table).values(snippetData);
    const inserted = await mysqlDb.select().from(table).orderBy(desc(table.id)).limit(1);
    return inserted[0];
  }
  throw new Error('Database not initialized');
}

export async function updateSnippet(id: number, data: { title: string; description: string; code: string; language: string }): Promise<Snippet | null> {
  const now = Math.floor(Date.now() / 1000);
  const updateData = {
    ...data,
    updatedAt: now,
  };

  if (currentType === 'sqlite' && sqliteDb) {
    const table = snippetsSqlite;
    const result = await sqliteDb.update(table).set(updateData).where(eq(table.id, id)).returning();
    return result.length > 0 ? result[0] : null;
  } else if (mysqlDb) {
    const table = snippetsMysql;
    await mysqlDb.update(table).set(updateData).where(eq(table.id, id));
    const updated = await mysqlDb.select().from(table).where(eq(table.id, id)).limit(1);
    return updated.length > 0 ? updated[0] : null;
  }
  throw new Error('Database not initialized');
}

export async function deleteSnippet(id: number): Promise<boolean> {
  if (currentType === 'sqlite' && sqliteDb) {
    const table = snippetsSqlite;
    const existing = await sqliteDb.select().from(table).where(eq(table.id, id)).limit(1);
    if (existing.length === 0) return false;
    await sqliteDb.delete(table).where(eq(table.id, id));
    return true;
  } else if (mysqlDb) {
    const table = snippetsMysql;
    const existing = await mysqlDb.select().from(table).where(eq(table.id, id)).limit(1);
    if (existing.length === 0) return false;
    await mysqlDb.delete(table).where(eq(table.id, id));
    return true;
  }
  throw new Error('Database not initialized');
}
