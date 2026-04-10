import { Link } from 'react-router'
import { cn } from '../../utils/cn'
import { Avatar } from '../ui/Avatar'
import { CURRENT_USER } from '../../constants/user'

interface HeaderProps {
  onNewPost: () => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

export function Header({ onNewPost, theme, onToggleTheme }: HeaderProps) {
  return (
    <header
      className={cn(
        'bg-white dark:bg-gray-900',
        'border-b border-gray-200 dark:border-gray-800',
        'sticky top-0 z-10 transition-colors',
      )}
    >
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          to="/"
          className="text-xl font-bold text-indigo-600 dark:text-indigo-400 tracking-tight"
        >
          DevThread
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleTheme}
            className={cn(
              'w-8 h-8 rounded-full',
              'flex items-center justify-center',
              'text-lg bg-transparent border-none cursor-pointer',
              'text-gray-500 dark:text-gray-400',
              'hover:bg-gray-100 dark:hover:bg-gray-800',
              'transition-colors',
            )}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '\u2600\uFE0F' : '\uD83C\uDF19'}
          </button>
          <button
            onClick={onNewPost}
            className={cn(
              'bg-primary text-white',
              'px-3 py-1.5 rounded-md',
              'text-sm font-medium cursor-pointer',
              'hover:bg-primary-hover transition-colors',
              'hidden sm:inline-flex',
            )}
          >
            + New Post
          </button>
          <button
            onClick={onNewPost}
            className={cn(
              'bg-primary text-white',
              'w-8 h-8 rounded-full',
              'text-lg font-medium cursor-pointer',
              'hover:bg-primary-hover transition-colors',
              'flex items-center justify-center sm:hidden',
            )}
            aria-label="New Post"
          >
            +
          </button>
          <Avatar src={CURRENT_USER.avatar} alt={CURRENT_USER.name} size="sm" />
        </div>
      </div>
    </header>
  )
}
