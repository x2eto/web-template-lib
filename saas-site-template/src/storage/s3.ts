import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {getSignedUrl} from '@aws-sdk/s3-request-presigner';
import type {RuntimeEnv} from '../config/runtime';
import type {StorageAdapter} from './adapter';
import {contentDisposition} from './filename';

const downloadUrlTtlSeconds = 300;

export function createS3Storage(env: RuntimeEnv): StorageAdapter {
  const client = new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID!,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY!,
    },
  });
  const bucket = env.S3_BUCKET!;

  return {
    async put({key, body, contentType}) {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
    },

    async get(key) {
      const response = await client.send(
        new GetObjectCommand({Bucket: bucket, Key: key}),
      );
      if (!response.Body) return null;
      return {
        body: response.Body.transformToWebStream() as ReadableStream<Uint8Array>,
        size: response.ContentLength ?? 0,
      };
    },

    async delete(key) {
      await client.send(new DeleteObjectCommand({Bucket: bucket, Key: key}));
    },

    async presignDownload(key, filename) {
      return getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ResponseContentDisposition: contentDisposition(filename),
        }),
        {expiresIn: downloadUrlTtlSeconds},
      );
    },
  };
}
