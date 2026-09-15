import { auth } from '@/lib/auth/server';

const handlers = auth.handler();

// Cast to any to bypass Next.js 15+ Promise<Params> strict type checking
// which might conflict with Better Auth's handler signature
export const GET = handlers.GET as any;
export const POST = handlers.POST as any;
