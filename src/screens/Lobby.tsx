import { useState } from 'react'
import { CardEditor } from './CardEditor'
import { Link, Navigate } from 'react-router-dom'
import characters from '../content/characters.json'
import { useRoom } from '../room/RoomProvider'
import { VoicePreview } from '../voice/VoicePreview'
import { useAction } from '../room/useAction'

export function Lobby() {
  const { room, self, connected, request, socket } = useRoom()
  const action = useAction()
  const card = useAction()
  const [skipped, setSkipped] = useState(false)
  const me = room?.participants.find(({ id }) => id === self?.participantId)
  const queued = Boolean(self && room?.queue.includes(self.participantId))
  const selected = characters.find(({ id }) => id === me?.character)
  if (room?.phase === 'calling') return <Navigate to="/stage" replace />

  if (room?.phase === 'finale' || room?.phase === 'ended') return <Navigate to="/results" replace />
  return <section>
    <h1>대기·신청</h1>
    {me && <p>{selected?.emoji} {me.nickname}</p>}
    {!self && <p><Link to="/">첫 화면에서 방에 입장해 주세요.</Link></p>}
    {self && socket && room?.phase === 'lobby' && !self.cardSubmitted && !skipped && <CardEditor
      submit={(text) => void card.run(() => request('card:submit', { text }))}
      skip={() => setSkipped(true)} busy={card.busy || !connected} error={card.error}
    />}
    {self && <button disabled={!connected || !socket || queued || action.busy || room?.phase !== 'lobby'}
      onClick={() => void action.run(() => request('queue:apply', {}))}>
      {queued ? '발표 신청 완료' : '발표 신청'}
    </button>}
    {action.error && <p role="alert">{action.error}</p>}
    <VoicePreview />
  </section>
}
