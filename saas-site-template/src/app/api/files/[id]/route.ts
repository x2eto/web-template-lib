import {NextResponse} from 'next/server';
import {getSession} from '@/lib/session';
import {getStorage} from '@/storage';
import {deleteFileRecord, findFile} from '@/storage/files';

export async function DELETE(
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

  await getStorage().delete(file.key);
  await deleteFileRecord(file.id);

  return new NextResponse(null, {status: 204});
}
