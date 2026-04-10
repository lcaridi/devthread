import { useState } from 'react'
import { Outlet } from 'react-router'
import { Header } from './Header'
import { PostFormModal } from '../posts/PostFormModal'
import { useTheme } from '../../hooks/useTheme'

export function AppLayout() {
  const [showNewPost, setShowNewPost] = useState(false)
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
      <Header onNewPost={() => setShowNewPost(true)} theme={theme} onToggleTheme={toggleTheme} />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Outlet />
      </main>
      <PostFormModal isOpen={showNewPost} onClose={() => setShowNewPost(false)} />
    </div>
  )
}
