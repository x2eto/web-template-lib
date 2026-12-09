export interface PutObjectInput {
  key: string;
  body: Uint8Array;
  contentType: string;
}

export interface StoredObject {
  body: ReadableStream<Uint8Array>;
  size: number;
}

export interface StorageAdapter {
  put(input: PutObjectInput): Promise<void>;
  get(key: string): Promise<StoredObject | null>;
  delete(key: string): Promise<void>;
  presignDownload?(key: string, filename: string): Promise<string>;
}
