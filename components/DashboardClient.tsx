'use client';

import { createBrowserClient } from '@/lib/supabase/client';
import AuthButton from '@/components/AuthButton';
import AddBookmarkForm from '@/components/AddBookmarkForm';
import BookmarkList from '@/components/BookmarkList';
import { useEffect, useState } from 'react';
import type { Bookmark } from '@/lib/types';

export default function DashboardClient({
  user,
  initialBookmarks,
}: {
  user: any;
  initialBookmarks: Bookmark[];
}) {
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const supabase = createBrowserClient();

  useEffect(() => {
    const channel = supabase
      .channel('bookmarks')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setBookmarks((prev) => [payload.new as Bookmark, ...prev]);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setBookmarks((prev) =>
            prev.filter((bookmark) => bookmark.id !== payload.old.id)
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user.id, supabase]);

  const handleBookmarkAdded = (bookmark: Bookmark) => {
    setBookmarks((prev) => [bookmark, ...prev]);
  };

  const handleBookmarkDeleted = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-zinc-400 text-sm mt-1">
              Welcome back, {user.user_metadata?.full_name || user.email}
            </p>
          </div>
          <AuthButton user={user} />
        </header>

        <section className="mb-8">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Bookmark</h2>
          <AddBookmarkForm onBookmarkAdded={handleBookmarkAdded} />
        </section>

        <section>
          <h2 className="text-lg font-semibold text-white mb-4">
            Your Bookmarks
            {bookmarks.length > 0 && (
              <span className="ml-2 text-sm font-normal text-zinc-400">
                ({bookmarks.length})
              </span>
            )}
          </h2>
          <BookmarkList
            initialBookmarks={bookmarks}
            userId={user.id}
            onDelete={handleBookmarkDeleted}
          />
        </section>
      </div>
    </main>
  );
}
