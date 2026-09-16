import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect('/login');
  }

  // The admin plugin injects the role field, or we manually added it
  if (session.user.role !== 'admin') {
    redirect('/'); // Go to home if not admin
  }

  return <>{children}</>;
}
