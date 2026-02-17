import { createServerClient } from '@/lib/supabase/server';
import AuthButton from '@/components/AuthButton';

export default async function Home() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Smart Bookmark App
          </h1>
          <p className="text-zinc-400">
            Save and organize your favorite links
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          <AuthButton user={user} />
        </div>

        <p className="text-center text-zinc-500 text-sm mt-6">
          Sign in to access your personal bookmarks
        </p>
      </div>
    </main>
  );
}
