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
    {/* 모달이 열리면 상단 바가 비활성화되므로, 같은 자리(우측 상단)에 음악 버튼 하나만 띄운다 */}
    <div className="dialog-music"><MusicSwitch /></div>
    {onClose && <button type="button" className="dialog-close" onClick={onClose} aria-label="닫기">×</button>}
    <h1 ref={heading} tabIndex={-1} id={id}>{title}</h1>
    {children}
  </dialog>
}
