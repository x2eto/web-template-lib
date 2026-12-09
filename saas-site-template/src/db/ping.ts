import {sql} from 'drizzle-orm';
import {getDatabase} from './client';

async function main() {
  const result = await getDatabase().execute(sql`select 1 as ok`);
  const row = result.rows[0] as {ok: number} | undefined;

  if (row?.ok !== 1) {
    throw new Error('Database check failed');
  }

  console.log('Database connection ok');
}

void main();
