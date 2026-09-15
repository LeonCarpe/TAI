import { auth } from '@/lib/auth/server';
import { NextRequest } from 'next/server';

const handlers = auth.handler();

export async function GET(req: NextRequest, ctx: any) {
  return handlers.GET(req, ctx);
}

export async function POST(req: NextRequest, ctx: any) {
  return handlers.POST(req, ctx);
}

export async function OPTIONS(req: NextRequest) {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
