import {NextResponse} from 'next/server';
import {getSession} from '@/lib/session';
import {getStorage} from '@/storage';
import {
  buildObjectKey,
  createFile,
  listFiles,
  maxUploadBytes,
} from '@/storage/files';
import {sanitizeFilename} from '@/storage/filename';

export async function GET(request: Request) {
  const session = await getSession(request.headers);
  if (!session) {
    return NextResponse.json({error: 'unauthorized'}, {status: 401});
  }

  const files = await listFiles(session.user.id);
  return NextResponse.json({files});
}

export async function POST(request: Request) {
  const session = await getSession(request.headers);
  if (!session) {
    return NextResponse.json({error: 'unauthorized'}, {status: 401});
  }

  const form = await request.formData();
  const upload = form.get('file');
  if (!(upload instanceof File)) {
    return NextResponse.json({error: 'file is required'}, {status: 400});
  }
  if (upload.size === 0) {
    return NextResponse.json({error: 'file is empty'}, {status: 400});
  }
  if (upload.size > maxUploadBytes) {
    return NextResponse.json({error: 'file is too large'}, {status: 413});
  }

  const storage = getStorage();
  const key = buildObjectKey(session.user.id);
  const contentType = upload.type || 'application/octet-stream';

  await storage.put({
    key,
    body: new Uint8Array(await upload.arrayBuffer()),
    contentType,
  });

  try {
    const file = await createFile({
      userId: session.user.id,
      key,
      filename: sanitizeFilename(upload.name),
      contentType,
      size: upload.size,
    });
    return NextResponse.json({file}, {status: 201});
  } catch (error) {
    await storage.delete(key);
    throw error;
  }
}
