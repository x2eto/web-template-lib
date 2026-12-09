import {NextResponse} from 'next/server';
import {getSession} from '@/lib/session';
import {getStorage} from '@/storage';
import {findFile} from '@/storage/files';
import {contentDisposition} from '@/storage/filename';

export async function GET(
  request: Request,
  {params}: {params: Promise<{id: string}>},
) {
  const session = await getSession(request.headers);
  if (!session) {
    return NextResponse.json({error: 'unauthorized'}, {status: 401});
  }

  const {id} = await params;
  const file = await findFile(id);
  if (!file || file.userId !== session.user.id) {
    return NextResponse.json({error: 'not found'}, {status: 404});
  }

  const storage = getStorage();
  if (storage.presignDownload) {
    const url = await storage.presignDownload(file.key, file.filename);
    return NextResponse.redirect(url);
  }

  const object = await storage.get(file.key);
  if (!object) {
    return NextResponse.json({error: 'not found'}, {status: 404});
  }

  return new Response(object.body, {
    headers: {
      'content-type': file.contentType,
      'content-length': String(object.size),
      'content-disposition': contentDisposition(file.filename),
      'cache-control': 'private, no-store',
    },
  });
}
