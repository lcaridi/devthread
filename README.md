# DevThread

A mini social network frontend built with React and TypeScript, featuring posts and Reddit-style threaded comments.

**Live demo:** https://master.d15ccu4smbtgz3.amplifyapp.com (AWS Amplify Hosting)

## Tech Stack

- **React 19** + **TypeScript**: UI framework with type safety
- **Vite 8**: Build tool and dev server
- **Tailwind CSS v4**: Utility-first styling with dark mode support
- **TanStack Query v5**: Server state management with caching, infinite queries, and optimistic updates
- **React Router v7**: Client-side routing
- **Vitest** + **React Testing Library**: Unit and integration testing (41 tests)
- **Nginx**: Serving via Docker

## Features

- **Post feed** with infinite scroll pagination (10 posts per page, auto-loads on scroll)
- **Search** posts by keyword (debounced, server-side via mockAPI)
- **Sort** posts by date or title (ascending/descending)
- **Post detail** page with full content and threaded comments
- **Full CRUD** for posts and comments (create, edit, delete)
- **Threaded comments**: Reddit-style nested tree built from flat API data using an O(n) algorithm
- **Collapsible threads**: `[-]`/`[+]` toggle at every nesting level with descendant count
- **Optimistic updates**: instant UI feedback on comment create, edit, and delete with rollback on error
- **Dark mode**: auto-detects system preference, manual toggle, persisted in localStorage
- **Responsive design**: mobile-first layout with adaptive header and touch-friendly targets
- **Avatar fallback**: handles broken/relative URLs from shared mockAPI with initials

## Getting Started

### Prerequisites

- Node.js 20+
- npm 9+

### Install & Run

```bash
npm install
npm run dev
```

### Run Tests

```bash
npm test            # single run
npm run test:watch  # watch mode
```

### Docker

```bash
docker build -t devthread .
docker run -p 8080:80 devthread
# Open http://localhost:8080
```

## Architecture

### Project Structure

```
src/
  api/          
  hooks/        
  types/        
  utils/        
  components/
    layout/     
    posts/      
    comments/   
    ui/         
  pages/        
  constants/    
```

### Some design decisions that I took

**Comment Tree Algorithm**: The API returns a flat array of comments with `parentId` references. I build a tree structure in O(n) using a two-pass algorithm: first creating all nodes in a Map, then wiring parent-child relationships. Orphaned comments (whose parent was deleted) are treated as root comments. Each level is sorted by date (newest first).

**Infinite Scroll with `useInfiniteQuery`**: Posts load 10 at a time using `useInfiniteQuery` with an `IntersectionObserver` sentinel element. The `getNextPageParam` function detects the last page when fewer than `PAGE_SIZE` results are returned. A "Load more" button provides a fallback for accessibility.

**Optimistic Updates**: Comment mutations (create, edit, delete) use TanStack Query's `onMutate` → `onError` → `onSettled` pattern. The cache is updated immediately on user action, rolled back if the API call fails, and revalidated from the server regardless.

**Data Fetching Strategy**: TanStack Query handles all server state. Queries use `staleTime: 60s` to avoid unnecessary refetches when navigating. The post detail query seeds its `initialData` from the cached post list, enabling instant navigation from list to detail. Search and sort are handled server-side via mockAPI query parameters.

**Dark Mode**: Uses Tailwind's `dark:` variant with a class-based strategy. The `useTheme` hook reads system preference on first load, then persists the user's choice in `localStorage`. The toggle lives in the header for easy access.

**No Global State Library**: There's no Redux/Zustand/Context. Server state lives in TanStack Query's cache. The only client state is local UI toggles (`useState`): edit mode, reply form visibility, modal open/close, theme. This is intentional: the app has no global client state that needs sharing across distant components.

**Separation of Concerns**: The `api/` layer is pure functions with no React dependencies. The `hooks/` layer wraps those in TanStack Query. Components never call `fetch` directly. This makes the API layer testable in isolation and the hooks reusable across components.
