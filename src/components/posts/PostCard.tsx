import { Link } from 'react-router'
import { cn } from '../../utils/cn'
import type { Post } from '../../types/post'
import { Avatar } from '../ui/Avatar'
import { formatRelativeTime } from '../../utils/date'

interface PostCardProps {
  post: Post
  variant?: 'compact' | 'full'
}

export function PostCard({ post, variant = 'compact' }: PostCardProps) {
  const content =
    variant === 'compact' && post.content.length > 180
      ? post.content.slice(0, 180) + '...'
      : post.content

  const card = (
    <article
      className={cn(
        'bg-white dark:bg-gray-900 rounded-lg p-4 sm:p-5',
        'border border-gray-200 dark:border-gray-800',
        'transition-all duration-200 animate-fade-in',
        variant === 'compact' && 'hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-sm',
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <Avatar src={post.avatar} alt={post.name} size="sm" />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{post.name}</span>
        <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto sm:ml-0">
          {formatRelativeTime(post.createdAt)}
        </span>
      </div>
      <h2
        className={cn(
          'font-semibold text-gray-900 dark:text-gray-100 mb-1 leading-snug',
          variant === 'compact' ? 'text-base' : 'text-lg sm:text-xl',
        )}
      >
        {post.title}
      </h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
        {content}
      </p>
    </article>
  )

  if (variant === 'compact') {
    return (
      <Link to={`/post/${post.id}`} className="block">
        {card}
      </Link>
    )
  }

  return card
}
