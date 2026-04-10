import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="text-center py-20">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">404</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">Page not found</p>
      <Link to="/" className="text-primary hover:text-primary-hover font-medium">
        Back to home
      </Link>
    </div>
  )
}
