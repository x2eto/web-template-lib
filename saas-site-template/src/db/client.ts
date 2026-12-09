import {mkdirSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {drizzle as drizzleNodePg} from 'drizzle-orm/node-postgres';
import type {NodePgDatabase} from 'drizzle-orm/node-postgres';
import {drizzle as drizzlePglite} from 'drizzle-orm/pglite';
import {Pool} from 'pg';
import {readRuntimeEnv} from '../config/runtime';
import * as schema from './schema';

export type Database = NodePgDatabase<typeof schema>;

export interface DatabaseOptions {
  driver?: 'pglite' | 'postgres';
  dataDir?: string;
  connectionString?: string;
}

export function createDatabase(options: DatabaseOptions = {}): Database {
  const env = readRuntimeEnv();
  const driver = options.driver ?? env.DATABASE_DRIVER;

  if (driver === 'postgres') {
    const connectionString = options.connectionString ?? env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is required when DATABASE_DRIVER=postgres');
    }
    return drizzleNodePg(new Pool({connectionString}), {
      schema,
    }) as unknown as Database;
  }

  const dataDir = options.dataDir ?? env.PGLITE_DATA_DIR;
  if (dataDir !== 'memory://') {
    mkdirSync(dataDir, {recursive: true});
  }
  return drizzlePglite(new PGlite(dataDir), {schema}) as unknown as Database;
}

const globalForDatabase = globalThis as typeof globalThis & {
  __morrowDatabase?: Database;
};

export function getDatabase(): Database {
  if (!globalForDatabase.__morrowDatabase) {
    globalForDatabase.__morrowDatabase = createDatabase();
  }
  return globalForDatabase.__morrowDatabase;
}
