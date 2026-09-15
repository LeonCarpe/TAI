import { createNeonAuth } from '@neondatabase/auth/next/server';

export const auth = createNeonAuth({
  baseUrl: process.env.BETTER_AUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000'),
  cookies: {
    secret: process.env.BETTER_AUTH_SECRET || 'super_secret_tai_ops_studio_key_2026',
  },
});
