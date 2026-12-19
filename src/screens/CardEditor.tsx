import { useState, type FormEvent } from 'react'
import { LIMITS } from '../contract'
import starters from '../content/card_starters.json'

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
  return <form className="card-editor" onSubmit={send}>
    <label htmlFor="card-starter">시작 문구</label>
    <select id="card-starter" defaultValue="" disabled={busy} onChange={(event) => setText(event.target.value)}>
      <option value="">직접 쓰기</option>
      {starters.map((starter) => <option key={starter}>{starter}</option>)}
    </select>
    <label htmlFor="card-text">카드 내용 ({text.length}/{LIMITS.cardMaxLength})</label>
    <textarea id="card-text" value={text} maxLength={LIMITS.cardMaxLength} disabled={busy}
      onChange={(event) => setText(event.target.value.slice(0, LIMITS.cardMaxLength))} />
    <p>실명, 연락처, 학교와 회사는 빼 주세요.</p>
    <div className="actions">
      <button type="button" disabled={busy} onClick={skip}>건너뛰기</button>
      <button className="primary-action" disabled={busy || !text.trim()}>카드 봉인하기</button>
    </div>
    {error && <p role="alert">{error}</p>}
  </form>
}
