'use client';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  created_at: string;
}

interface BookmarkCardProps {
  bookmark: Bookmark;
  onDelete: (id: string) => void;
  deleting: boolean;
}

export default function BookmarkCard({ bookmark, onDelete, deleting }: BookmarkCardProps) {
  const formattedDate = new Date(bookmark.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-colors group">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-white truncate mb-1">
            {bookmark.title}
          </h3>
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-500 text-sm hover:underline truncate block"
          >
            {bookmark.url.replace(/^https?:\/\//, '')}
          </a>
          <p className="text-zinc-500 text-xs mt-2">
            {formattedDate}
          </p>
        </div>
        <button
          onClick={() => onDelete(bookmark.id)}
          disabled={deleting}
          className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-red-500 transition-all disabled:opacity-50"
          title="Delete bookmark"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
