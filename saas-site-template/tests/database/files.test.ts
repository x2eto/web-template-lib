import assert from 'node:assert/strict';
import {join} from 'node:path';
import {after, before, beforeEach, test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {sql} from 'drizzle-orm';
import {drizzle} from 'drizzle-orm/pglite';
import {migrate} from 'drizzle-orm/pglite/migrator';
import type {Database} from '../../src/db/client';
import {schema, user} from '../../src/db/schema';
import {
  buildObjectKey,
  createFile,
  deleteFileRecord,
  findFile,
  listFiles,
} from '../../src/storage/files';

let client: PGlite;
let database: Database;

before(async () => {
  client = new PGlite();
  const db = drizzle(client, {schema});
  await migrate(db, {migrationsFolder: join(process.cwd(), 'drizzle')});
  database = db as unknown as Database;
});

after(async () => {
  await client.close();
});

beforeEach(async () => {
  await database.execute(sql`TRUNCATE stored_file, "user" CASCADE`);
  await database.insert(user).values([
    {id: 'u1', name: 'Ada', email: 'ada@example.com'},
    {id: 'u2', name: 'Grace', email: 'grace@example.com'},
  ]);
});

test('a file record keeps its metadata and is found by id', async () => {
  const key = buildObjectKey('u1');
  const created = await createFile(
    {
      userId: 'u1',
      key,
      filename: 'notes.txt',
      contentType: 'text/plain',
      size: 12,
    },
    database,
  );

  assert.equal(created.key, key);
  assert.match(key, /^users\/u1\/[0-9a-f-]{36}$/);
  assert.deepEqual(await findFile(created.id, database), created);
});

test('listing only returns the files of the given user, newest first', async () => {
  const first = await createFile(
    {
      userId: 'u1',
      key: buildObjectKey('u1'),
      filename: 'first.txt',
      contentType: 'text/plain',
      size: 1,
    },
    database,
  );
  const second = await createFile(
    {
      userId: 'u1',
      key: buildObjectKey('u1'),
      filename: 'second.txt',
      contentType: 'text/plain',
      size: 2,
    },
    database,
  );
  await createFile(
    {
      userId: 'u2',
      key: buildObjectKey('u2'),
      filename: 'other.txt',
      contentType: 'text/plain',
      size: 3,
    },
    database,
  );

  const files = await listFiles('u1', database);
  assert.deepEqual(
    files.map((file) => file.filename),
    ['second.txt', 'first.txt'],
  );
  assert.ok(files[0].createdAt >= files[1].createdAt);
  assert.ok(first.id !== second.id);
});

test('deleting a record leaves the other users untouched', async () => {
  const mine = await createFile(
    {
      userId: 'u1',
      key: buildObjectKey('u1'),
      filename: 'mine.txt',
      contentType: 'text/plain',
      size: 1,
    },
    database,
  );
  const theirs = await createFile(
    {
      userId: 'u2',
      key: buildObjectKey('u2'),
      filename: 'theirs.txt',
      contentType: 'text/plain',
      size: 1,
    },
    database,
  );

  await deleteFileRecord(mine.id, database);

  assert.equal(await findFile(mine.id, database), undefined);
  assert.ok(await findFile(theirs.id, database));
});
