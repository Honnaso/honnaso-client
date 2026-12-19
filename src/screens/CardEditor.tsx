import { useEffect, useState, type FormEvent } from 'react'
import { LIMITS } from '../contract'

export function CardEditor({ submit, onSealed, error = '' }: {
  submit: (text: string) => Promise<boolean> | boolean
  onSealed: () => void
  error?: string
}) {
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<'writing' | 'sending' | 'sealed'>('writing')

  useEffect(() => {
    if (phase !== 'sealed') return
    const timer = window.setTimeout(onSealed, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 750)
    return () => window.clearTimeout(timer)
  }, [phase, onSealed])

  async function send(event: FormEvent) {
    event.preventDefault()
    if (phase !== 'writing' || !text.trim()) return
    setPhase('sending')
    if (await submit(text.trim())) setPhase('sealed')
    else setPhase('writing')
  }

  if (phase === 'sealed') return <div className="seal-scene" role="status">
    <span className="envelope envelope-sealing" aria-hidden="true"><i /><b /></span>
    <p>카드를 봉투에 담았어요.</p>
  </div>

  return <form className="card-editor stationery" onSubmit={(event) => void send(event)}>
    <label htmlFor="card-text">나의 TMI</label>
    <textarea id="card-text" value={text} maxLength={LIMITS.cardMaxLength} disabled={phase !== 'writing'}
      placeholder="나만 아는 이야기를 한 줄 적어 보세요."
      onChange={(event) => setText(event.target.value)} required />
    <span className="card-count">{text.length} / {LIMITS.cardMaxLength}</span>
    <p>실명이나 연락처는 빼 주세요.</p>
    <button className="primary-action" disabled={phase !== 'writing' || !text.trim()}>
      {phase === 'sending' ? '전달 중' : '카드 전달하기'}
    </button>
    {error && <p role="alert">{error}</p>}
  </form>
}
