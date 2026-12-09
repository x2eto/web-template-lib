import {existsSync, mkdirSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {PGlite} from '@electric-sql/pglite';
import {drizzle as drizzleNodePg} from 'drizzle-orm/node-postgres';
import {migrate as migrateNodePg} from 'drizzle-orm/node-postgres/migrator';
import {drizzle as drizzlePglite} from 'drizzle-orm/pglite';
import {migrate as migratePglite} from 'drizzle-orm/pglite/migrator';
import {Pool} from 'pg';
import {readRuntimeEnv} from '../config/runtime';
import * as schema from './schema';

const migrationsFolder = join(process.cwd(), 'drizzle');

function hasMigrations() {
  return (
    existsSync(migrationsFolder) &&
    readdirSync(migrationsFolder).some((file) => file.endsWith('.sql'))
  );
}

async function main() {
  if (!hasMigrations()) {
    console.log('No migrations to apply');
    return;
  }

  const env = readRuntimeEnv();

  if (env.DATABASE_DRIVER === 'postgres') {
    if (!env.DATABASE_URL) {
      throw new Error('DATABASE_URL is required when DATABASE_DRIVER=postgres');
    }
    const pool = new Pool({connectionString: env.DATABASE_URL});
    await migrateNodePg(drizzleNodePg(pool, {schema}), {migrationsFolder});
    await pool.end();
  } else {
    mkdirSync(env.PGLITE_DATA_DIR, {recursive: true});
    const client = new PGlite(env.PGLITE_DATA_DIR);
    await migratePglite(drizzlePglite(client, {schema}), {migrationsFolder});
    await client.close();
  }

  console.log('Migrations applied');
}

void main();
