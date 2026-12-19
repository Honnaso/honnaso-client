import { useEffect, useState, type FormEvent } from 'react'
import { LIMITS } from '../contract'

export function CardEditor({ submit, onSealed, onSkip, error = '' }: {
  submit: (text: string) => Promise<boolean> | boolean
  onSealed: () => void
  /** 혼자 체험에서만 넘긴다. 실시간 방에는 건너뛰기가 없다 */
  onSkip?: () => void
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
    <label className="sr-only" htmlFor="card-text">나의 TMI</label>
    <textarea id="card-text" value={text} maxLength={LIMITS.cardMaxLength} disabled={phase !== 'writing'}
      placeholder="사실 저는 크리스마스 케이크를 혼자 한 판 먹어요."
      onChange={(event) => setText(event.target.value)} required />
    <div className="card-meta">
      <p>실명이나 연락처는 빼 주세요.</p>
      <span className="card-count">{text.length} / {LIMITS.cardMaxLength}</span>
    </div>
    <div className="card-actions">
      <button className="primary-action" disabled={phase !== 'writing' || !text.trim()}>
        {phase === 'sending' ? '봉인 중' : '카드 봉인하기'}
      </button>
      {onSkip && <button type="button" className="secondary-action" disabled={phase !== 'writing'} onClick={onSkip}>건너뛰기</button>}
    </div>
    {error && <p role="alert">{error}</p>}
  </form>
}
