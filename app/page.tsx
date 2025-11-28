'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth-client';
import LandingPage from '@/components/LandingPage';

export default function Home() {
  const router = useRouter();
  const user = getCurrentUser();

  useEffect(() => {
    // If user is logged in, redirect to their list
    if (user) {
      router.push(`/list/${user.slug}`);
    }
  }, [user, router]);

  // Show landing page for non-logged-in users
  return <LandingPage />;
}

