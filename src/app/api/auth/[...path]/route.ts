import { auth } from '@/lib/auth/server';
import { toNextJsHandler } from 'better-auth/next-js';

// Force Node.js runtime - needed for pg (postgres) which doesn't work on Edge
export const runtime = 'nodejs';

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;
export const POST = handlers.POST;
