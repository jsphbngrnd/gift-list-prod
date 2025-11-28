'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getUserBySlug } from '@/lib/auth-client';
import GiftListView from '@/components/GiftListView';
import Navbar from '@/components/Navbar';

export default function SharedListPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [user, setUser] = useState(getUserBySlug(slug));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      const foundUser = getUserBySlug(slug);
      setUser(foundUser);
    }
    setIsLoading(false);
  }, [slug]);
  
  if (isLoading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-gray-600">Loading...</div>
        </main>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">List not found</h1>
            <p className="text-gray-600">This gift list doesn't exist or has been removed.</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <GiftListView userId={user.id} />
      </main>
    </>
  );
}

