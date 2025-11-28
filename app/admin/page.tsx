import GiftListAdmin from '@/components/GiftListAdmin';
import AuthGuard from '@/components/AuthGuard';

export default function AdminPage() {
  return (
    <AuthGuard>
      <main className="min-h-screen bg-gray-50">
        <GiftListAdmin />
      </main>
    </AuthGuard>
  );
}

