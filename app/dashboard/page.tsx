import { createServerClient } from '@/lib/supabase/server';
import DashboardClient from '@/components/DashboardClient';

export default async function Dashboard() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-400">Redirecting to login...</p>
      </div>
    );
  }

  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return (
    <DashboardClient
      user={user}
      initialBookmarks={bookmarks || []}
    />
  );
}
