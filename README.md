# Smart Bookmark App

A production-ready bookmark management application with real-time synchronization, built with Next.js, Supabase, and Tailwind CSS.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL via Supabase
- **Authentication**: Supabase Auth (Google OAuth)
- **Real-time**: Supabase Realtime
- **Styling**: Tailwind CSS

## Project Structure

```
smart-bookmark-app/
├── app/
│   ├── auth/v1/callback/route.ts   # OAuth callback handler
│   ├── dashboard/page.tsx          # Protected dashboard page
│   ├── globals.css                 # Global styles
│   ├── layout.tsx                  # Root layout
│   └── page.tsx                    # Login page
├── components/
│   ├── AddBookmarkForm.tsx        # Add bookmark form
│   ├── AuthButton.tsx             # Sign in/out button
│   ├── BookmarkCard.tsx           # Bookmark card component
│   ├── BookmarkList.tsx           # Bookmark list with real-time
│   └── DashboardClient.tsx       # Dashboard client wrapper
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── env.ts                # Environment variables
│   └── types.ts                  # TypeScript types
├── middleware.ts                   # Route protection
├── supabase/setup.sql             # Database setup
└── README.md
```

## Database Schema

The `bookmarks` table structure:

```sql
CREATE TABLE bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## Row Level Security (RLS)

RLS policies ensure users can only access their own data:

```sql
-- Enable RLS
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- SELECT: Users can only read their own bookmarks
CREATE POLICY "Users can select own bookmarks"
ON bookmarks FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- INSERT: Users can only insert bookmarks with their own user_id
CREATE POLICY "Users can insert own bookmarks"
ON bookmarks FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can only delete their own bookmarks
CREATE POLICY "Users can delete own bookmarks"
ON bookmarks FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
```

**How RLS protects user data:**
- Every query checks if `auth.uid()` matches the `user_id` column
- Even if someone tries to manipulate API requests, the database enforces access control
- No global read access - users cannot see other users' bookmarks

## Realtime Updates

Supabase Realtime enables instant synchronization across clients:

```typescript
useEffect(() => {
  const channel = supabase
    .channel('bookmarks')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'bookmarks',
        filter: `user_id=eq.${userId}`,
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
        filter: `user_id=eq.${userId}`,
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
}, [userId, supabase]);
```

The filter `user_id=eq.${userId}` ensures users only receive their own changes.

## Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Get these from your Supabase project dashboard under **Project Settings → API**.

## Setup Instructions

1. **Create Supabase project** at [supabase.com](https://supabase.com)

2. **Configure Google OAuth:**
   - Go to Authentication → Providers → Google
   - Enable Google provider
   - Enter your Google Cloud OAuth credentials
   - Set redirect URI: `https://your-project.supabase.co/auth/v1/callback`

3. **Run database setup:**
   - Open Supabase SQL Editor
   - Copy contents of `supabase/setup.sql` and execute

4. **Configure environment:**
   ```bash
   cp .env.local.example .env.local
   # Edit with your Supabase credentials
   ```

5. **Run development server:**
   ```bash
   npm run dev
   ```

## Deployment

### Vercel Deployment

1. Push code to GitHub

2. Import project in Vercel

3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Deploy

**Production OAuth redirect URL:**
```
https://your-vercel-project.vercel.app/auth/v1/callback
```

Update this in Supabase Authentication → Providers → Google → Authorized Redirect URIs.

## Problems Faced and Solutions

### 1. Middleware Session Handling
Initial implementation had issues with session persistence. The fix was using `@supabase/ssr` to properly handle cookies in middleware, ensuring authentication state is consistent across requests.

### 2. Realtime Subscription Security
Realtime events were initially not filtered, potentially exposing data. Added user-specific filters (`user_id=eq.${userId}`) to ensure users only receive their own changes.

### 3. Component Type Mismatches
Server Components cannot pass event handlers to Client Components directly. Solved by creating a client-side wrapper (`DashboardClient`) that handles state management and passes data down.

### 4. URL Validation
Users could submit invalid URLs. Added strict validation that:
- Requires http:// or https:// protocol
- Validates proper URL format
- Rejects localhost or empty hostnames

## Tradeoffs

- **Simplicity over complexity**: Chose minimal UI over extensive features
- **Client-side optimistic updates**: Real-time provides instant feedback, but we rely on Supabase as source of truth
- **No optimistic UI for add**: BookmarkList handles real-time, so we rely on server response for simplicity

---

## Manual Testing Guide

### Prerequisites
- Supabase project created and configured
- Google OAuth enabled
- Database schema applied

### Test 1: Google Login Works
- [ ] Visit `/` (login page)
- [ ] Click "Sign in with Google" button
- [ ] Complete Google OAuth flow
- [ ] Verify redirect to `/dashboard`
- [ ] Verify user info displayed in header

### Test 2: Unauthorized Access Blocked
- [ ] Clear cookies/session
- [ ] Visit `/dashboard` directly
- [ ] Verify redirect to `/` login page

### Test 3: Bookmarks Are Private
- [ ] Sign in as User A
- [ ] Add a bookmark
- [ ] Sign out
- [ ] Sign in as User B (different Google account)
- [ ] Verify User A's bookmarks are NOT visible

### Test 4: Real-time Updates Work
- [ ] Open app in two different browser tabs
- [ ] Log in as same user in both tabs
- [ ] Add bookmark in Tab 1
- [ ] Verify bookmark appears instantly in Tab 2 (no refresh)
- [ ] Delete bookmark in Tab 2
- [ ] Verify bookmark removed instantly in Tab 1

### Test 5: Delete Works
- [ ] Add a bookmark
- [ ] Click delete button on bookmark card
- [ ] Verify bookmark removed from list
- [ ] Verify bookmark removed from database

### Test 6: RLS Enforced
In Supabase SQL Editor, run this as an authenticated user:

```sql
-- Check current user
SELECT auth.uid();

-- Try to insert with different user_id (should fail)
INSERT INTO bookmarks (user_id, title, url)
VALUES ('different-uuid-here', 'Test', 'https://test.com');

-- Try to select all bookmarks (should only return your own)
SELECT * FROM bookmarks;
```

- [ ] INSERT with wrong user_id fails
- [ ] SELECT returns only your own bookmarks

### Test 7: Vercel Deployment
- [ ] Deploy to Vercel
- [ ] Set environment variables in Vercel dashboard
- [ ] Update Supabase OAuth redirect for production URL
- [ ] Test login works in production
- [ ] Test bookmark CRUD works in production

### Test 8: Error Handling
- [ ] Try to add bookmark with empty title (shows validation error)
- [ ] Try to add bookmark with invalid URL (shows validation error)
- [ ] Try to add bookmark without logging in (shows auth error)

### Test 9: Loading States
- [ ] Page load shows skeleton cards
- [ ] Add bookmark shows loading spinner on button

### Test 10: Empty State
- [ ] Create new user with no bookmarks
- [ ] Verify empty state message displayed
- [ ] Verify bookmark icon and prompt shown
