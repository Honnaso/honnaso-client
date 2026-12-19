import { HostControls } from './HostControls'
import { useState, type FormEvent } from 'react'
import { roomError, useRoom } from '../room/RoomProvider'
import { mockMode } from '../config'

export function Admin() {
  const { room, self, connected, join } = useRoom()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isHost = room?.participants.some((person) => person.id === self?.participantId && person.isHost)

  async function authenticate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const roomCode = String(fields.get('roomCode') ?? '').trim()
    const operatorKey = String(fields.get('operatorKey') ?? '')
    form.reset()
    setError('')
    setBusy(true)
    try {
      const ack = await join({ mode: 'live', roomCode, operatorKey })
      if (!ack.ok) setError(ack.error === 'not_allowed' ? '운영자 키를 확인해 주세요.' : roomError(ack.error))
    } catch {
      setError('운영자 인증을 요청할 수 없어요.')
    } finally {
      setBusy(false)
    }
  }

  return <section className={isHost ? 'ops-page' : 'show-ticket'}>
    <p className={isHost ? 'show-eyebrow' : 'ticket-label'}>운영자 전용</p>
    <h1>방송 진행실</h1>
    {isHost ? <HostControls /> : <form onSubmit={authenticate}>
      <label htmlFor="operator-room">방 코드</label>
      <input id="operator-room" name="roomCode" required />
      <label htmlFor="operator-key">운영자 키</label>
      <input id="operator-key" name="operatorKey" type="password" autoComplete="off" required />
      <button className="primary-action" disabled={busy || !connected || mockMode}>운영자로 입장</button>
      {mockMode && <p>운영자 인증에는 서버 연결이 필요해요.</p>}
      {error && <p role="alert">{error}</p>}
    </form>}
  </section>
}
