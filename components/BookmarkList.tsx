'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import BookmarkCard from './BookmarkCard';
import type { Bookmark } from '@/lib/types';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface BookmarkListProps {
  initialBookmarks: Bookmark[];
  userId: string;
  onDelete?: (id: string) => void;
}

export default function BookmarkList({ initialBookmarks, userId, onDelete }: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(initialBookmarks.length === 0);
  const supabase = createBrowserClient();
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (initialBookmarks.length > 0) {
      setLoading(false);
    }
  }, [initialBookmarks]);

  useEffect(() => {
    const channelName = `bookmarks:${userId}`;

    channelRef.current = supabase
      .channel(channelName)
      .on(
        'postgres_changes' as never,
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        } as never,
        (payload: { new: Bookmark }) => {
          setBookmarks((prev) => {
            if (prev.some((b) => b.id === payload.new.id)) {
              return prev;
            }
            return [payload.new, ...prev];
          });
        }
      )
      .on(
        'postgres_changes' as never,
        {
          event: 'DELETE',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        } as never,
        (payload: { old: { id: string } }) => {
          setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [userId, supabase]);

  const handleDelete = useCallback(async (id: string) => {
    setDeletingId(id);
    const { error } = await supabase.from('bookmarks').delete().eq('id', id);
    
    if (!error) {
      setBookmarks((prev) => prev.filter((bookmark) => bookmark.id !== id));
      if (onDelete) {
        onDelete(id);
      }
    }
    setDeletingId(null);
  }, [onDelete, supabase]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 animate-pulse"
          >
            <div className="h-5 bg-zinc-800 rounded w-3/4 mb-3" />
            <div className="h-4 bg-zinc-800 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-16 w-16 mx-auto text-zinc-700 mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
        <h3 className="text-xl font-semibold text-white mb-2">No bookmarks yet</h3>
        <p className="text-zinc-500">
          Add your first bookmark using the form above
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {bookmarks.map((bookmark) => (
        <BookmarkCard
          key={bookmark.id}
          bookmark={bookmark}
          onDelete={handleDelete}
          deleting={deletingId === bookmark.id}
        />
      ))}
    </div>
  );
}
