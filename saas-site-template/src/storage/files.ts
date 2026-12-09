import {randomUUID} from 'node:crypto';
import {desc, eq} from 'drizzle-orm';
import {getDatabase, type Database} from '../db/client';
import {storedFile, type StoredFileRow} from '../db/schema';

export const maxUploadBytes = 25 * 1024 * 1024;

export interface CreateFileInput {
  userId: string;
  key: string;
  filename: string;
  contentType: string;
  size: number;
}

export function buildObjectKey(userId: string) {
  return `users/${userId}/${randomUUID()}`;
}

export async function createFile(
  input: CreateFileInput,
  database: Database = getDatabase(),
): Promise<StoredFileRow> {
  const [row] = await database.insert(storedFile).values(input).returning();
  return row;
}

export function listFiles(
  userId: string,
  database: Database = getDatabase(),
): Promise<StoredFileRow[]> {
  return database
    .select()
    .from(storedFile)
    .where(eq(storedFile.userId, userId))
    .orderBy(desc(storedFile.createdAt));
}

export async function findFile(
  id: string,
  database: Database = getDatabase(),
): Promise<StoredFileRow | undefined> {
  const [row] = await database.select().from(storedFile).where(eq(storedFile.id, id));
  return row;
}

export async function deleteFileRecord(
  id: string,
  database: Database = getDatabase(),
) {
  await database.delete(storedFile).where(eq(storedFile.id, id));
}
