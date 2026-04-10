import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'sm' | 'md'
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: cn(
    'bg-white dark:bg-gray-800',
    'text-gray-700 dark:text-gray-300',
    'border border-gray-300 dark:border-gray-600',
    'hover:bg-gray-50 dark:hover:bg-gray-700',
  ),
  danger: 'bg-danger text-white hover:bg-danger-hover',
  ghost: cn(
    'text-gray-500 dark:text-gray-400',
    'hover:text-gray-700 dark:hover:text-gray-200',
    'hover:bg-gray-100 dark:hover:bg-gray-800',
  ),
}

const sizeStyles = {
  sm: 'px-2.5 py-1 text-sm',
  md: 'px-4 py-2 text-sm',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center',
        'rounded-md font-medium cursor-pointer',
        'transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-primary/50',
        'disabled:opacity-50 disabled:pointer-events-none',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
