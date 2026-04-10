import { useState, useCallback, useRef, useEffect } from 'react'
import { cn } from '../../utils/cn'
import { usePostsInfiniteQuery, type PostListFilters } from '../../hooks/usePosts'
import { PostCard } from './PostCard'
import { PostCardSkeleton } from '../ui/Skeleton'
import { EmptyState } from '../ui/EmptyState'
import { Button } from '../ui/Button'

const controlStyles = cn(
  'px-3 py-2 rounded-md text-sm',
  'border border-gray-300 dark:border-gray-600',
  'bg-white dark:bg-gray-900',
  'text-gray-900 dark:text-gray-100',
  'placeholder:text-gray-400 dark:placeholder:text-gray-500',
  'focus:outline-none focus:ring-2 focus:ring-primary/50',
)

export function PostList() {
  const [filters, setFilters] = useState<PostListFilters>({
    sortBy: 'createdAt',
    order: 'desc',
  })
  const [searchInput, setSearchInput] = useState('')
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

  const { data, isLoading, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    usePostsInfiniteQuery(filters)

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value)
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    searchTimeoutRef.current = setTimeout(() => {
      setFilters((f) => ({ ...f, search: value || undefined }))
    }, 300)
  }, [])

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    }
  }, [])

  const posts = data?.pages.flat() ?? []

  const sentinelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search posts..."
          className={cn(controlStyles, 'flex-1')}
        />
        <select
          value={`${filters.sortBy}-${filters.order}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split('-') as [string, 'asc' | 'desc']
            setFilters((f) => ({ ...f, sortBy, order }))
          }}
          className={cn(controlStyles, 'cursor-pointer')}
        >
          <option value="createdAt-desc">Newest first</option>
          <option value="createdAt-asc">Oldest first</option>
          <option value="title-asc">Title A-Z</option>
          <option value="title-desc">Title Z-A</option>
        </select>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }, (_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <p className="text-red-500 mb-2">Failed to load posts</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">{error.message}</p>
        </div>
      )}

      {!isLoading && !error && posts.length === 0 && (
        <EmptyState
          title={filters.search ? 'No results found' : 'No posts yet'}
          description={
            filters.search
              ? 'Try a different search term.'
              : 'Be the first to start a conversation!'
          }
        />
      )}

      {posts.length > 0 && (
        <div className="flex flex-col gap-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <div ref={sentinelRef} />

      {isFetchingNextPage && (
        <div className="flex flex-col gap-3">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {hasNextPage && !isFetchingNextPage && (
        <div className="text-center">
          <Button variant="secondary" onClick={() => fetchNextPage()}>
            Load more
          </Button>
        </div>
      )}
    </div>
  )
}
