import {toNextJsHandler} from 'better-auth/next-js';
import {getAuth} from '@/lib/auth';

let handler: ReturnType<typeof toNextJsHandler> | undefined;

function getHandler() {
  handler ??= toNextJsHandler(getAuth());
  return handler;
}

export const GET = (request: Request) => getHandler().GET(request);

export const POST = (request: Request) => getHandler().POST(request);
