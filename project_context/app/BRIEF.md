# Field Notes

## Who uses it

A developer wants to jot down a short observation during a build and find it again after refreshing the page.

## First release

One responsive screen with a labeled composer, a character count, a Save button, search and a newest-first list. Give each note a timestamp. Use a quiet dark canvas, warm white text and one accent for actions. Show a useful hint before the first save.

Store only demo notes in this browser. Label the location clearly. Local storage offers no account isolation. Skip sign-in, syncing and deployment for this release.

## Data

A note has a generated UUID, a plain-text body of 1–500 trimmed characters and an ISO timestamp named created_at. Keep read and insert operations in one module so a future version can switch storage providers.

## Acceptance tests

1. On first launch the list is empty. Whitespace alone and 501 characters cannot be saved.
2. Save “Check Safari” and then “Test keyboard”. Reload. Both remain, newest first.
3. Search for “SAFARI”. Only the first note remains visible. Clear the search to recover both.
4. Simulate a failed write. The draft survives and an accessible error explains how to retry.
5. At 390 and 1440 pixels wide, long notes wrap and keyboard users can save and search.

## Later

A separate change can introduce Supabase Auth and owner-only access. Never upload existing local notes without the user's consent.
