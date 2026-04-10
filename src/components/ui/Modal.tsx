import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '../../utils/cn'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  actions?: ReactNode
}

export function Modal({ isOpen, onClose, title, children, actions }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen) {
      dialog.showModal()
    } else {
      dialog.close()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className={cn(
        'rounded-lg shadow-xl p-0 w-full max-w-md',
        'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 m-0',
        'bg-white dark:bg-gray-900',
        'text-gray-900 dark:text-gray-100',
        'backdrop:bg-black/50',
      )}
    >
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-2">{title}</h2>
        <div className="text-gray-600 dark:text-gray-400 text-sm">{children}</div>
        {actions && <div className="flex justify-end gap-2 mt-6">{actions}</div>}
      </div>
    </dialog>
  )
}
