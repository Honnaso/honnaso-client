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
  return <form onSubmit={send}>
    <h2>나의 TMI 카드</h2>
    <label htmlFor="card-starter">시작 문구</label>
    <select id="card-starter" defaultValue="" disabled={busy} onChange={(event) => setText(event.target.value)}>
      <option value="">직접 쓰기</option>
      {starters.map((starter) => <option key={starter}>{starter}</option>)}
    </select>
    <label htmlFor="card-text">카드 내용 ({text.length}/{LIMITS.cardMaxLength})</label>
    <textarea id="card-text" value={text} maxLength={LIMITS.cardMaxLength} disabled={busy}
      onChange={(event) => setText(event.target.value.slice(0, LIMITS.cardMaxLength))} />
    <button disabled={busy || !text.trim()}>카드 보내기</button>
    <button type="button" disabled={busy} onClick={skip}>건너뛰기</button>
    {error && <p role="alert">{error}</p>}
  </form>
}
