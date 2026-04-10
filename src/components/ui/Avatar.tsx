import { useState } from 'react'
import { cn } from '../../utils/cn'

interface AvatarProps {
  src: string
  alt: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeStyles = {
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
}

function getFallbackUrl(name: string) {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
}

export function Avatar({ src, alt, size = 'md' }: AvatarProps) {
  const [errored, setErrored] = useState(false)

  const isInvalidSrc = !src || src.startsWith('/') || src.includes('localhost')
  const imgSrc = errored || isInvalidSrc ? getFallbackUrl(alt) : src

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => setErrored(true)}
      className={cn(sizeStyles[size], 'rounded-full object-cover bg-gray-200 shrink-0')}
    />
  )
}
