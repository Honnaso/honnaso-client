import { useState, type FormEvent } from 'react'
import { LIMITS } from '../contract'

/** 첫 카드는 주제 선택 없이 "나의 TMI"로 고정한다. 우표 모양 편지지에 쓴다. */
export function CardEditor({ submit, skip, busy = false, error = '' }: {
  submit: (text: string) => void
  skip: () => void
  busy?: boolean
  error?: string
}) {
  const [text, setText] = useState('')
  function send(event: FormEvent) {
    event.preventDefault()
    if (!busy && text.trim()) submit(text.trim())
  }
  return <form className="tmi-card" onSubmit={send}>
    <div className="tmi-paper">
      <p className="tmi-emboss" aria-hidden="true">Merry Christmas</p>
      <h1 className="tmi-title">나의 TMI</h1>
      <p className="tmi-sub">오늘의 공감왕에게 익명으로 도착해요</p>
      <label className="sr-only" htmlFor="card-text">나의 TMI ({text.length}/{LIMITS.cardMaxLength})</label>
      <textarea id="card-text" value={text} maxLength={LIMITS.cardMaxLength} disabled={busy}
        placeholder="나만 아는 TMI 한 줄을 적어 주세요"
        onChange={(event) => setText(event.target.value.slice(0, LIMITS.cardMaxLength))} />
      <p className="tmi-count">{text.length} / {LIMITS.cardMaxLength}</p>
      <p className="tmi-note">실명, 연락처, 학교와 회사는 빼 주세요.</p>
      <div className="actions">
        <button type="button" disabled={busy} onClick={skip}>건너뛰기</button>
        <button className="tmi-send" disabled={busy || !text.trim()}>카드 봉인하기</button>
      </div>
      {error && <p role="alert" className="tmi-error">{error}</p>}
      <p className="tmi-foot" aria-hidden="true">Wait for you</p>
    </div>
  </form>
}
