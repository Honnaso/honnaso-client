import { useEffect, useId, useRef, type ReactNode } from 'react'
import { MusicSwitch } from '../voice/GameMusic'

export function GameDialog({ title, children, onClose, className = '' }: {
  title: string
  children: ReactNode
  onClose?: () => void
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [title])

  return <dialog ref={ref} className={'game-dialog ' + className} aria-labelledby={id} onCancel={(event) => {
    event.preventDefault()
    onClose?.()
  }}>
    <div className="game-dialog-bar">
      <MusicSwitch />
      {onClose && <button type="button" onClick={onClose} aria-label="닫기">×</button>}
    </div>
    <h1 ref={heading} tabIndex={-1} id={id}>{title}</h1>
    {children}
  </dialog>
}
