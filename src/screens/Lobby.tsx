import { useState } from 'react'
import { CardEditor } from './CardEditor'
import { Link, Navigate } from 'react-router-dom'
import characters from '../content/characters.json'
import { useRoom } from '../room/RoomProvider'
import { VoicePreview } from '../voice/VoicePreview'
import { useAction } from '../room/useAction'

export function Lobby() {
  const { room, self, connected, request, socket } = useRoom()
  const card = useAction()
  const [skipped, setSkipped] = useState(false)
  const me = room?.participants.find(({ id }) => id === self?.participantId)
  const selected = characters.find(({ id }) => id === me?.character)
  if (room?.phase === 'calling' || room?.phase === 'speaking' || room?.phase === 'empathy') return <Navigate to="/stage" replace />

  if (room?.phase === 'finale' || room?.phase === 'ended') return <Navigate to="/results" replace />
  return <section>
    <h1>대기실</h1>
    {me && <p>{selected?.emoji} {me.nickname}</p>}
    {!self && <p><Link to="/">첫 화면에서 방에 입장해 주세요.</Link></p>}
    {self && socket && room?.phase === 'lobby' && !self.cardSubmitted && !skipped && <CardEditor
      submit={(text) => void card.run(() => request('card:submit', { text }))}
      skip={() => setSkipped(true)} busy={card.busy || !connected} error={card.error}
    />}
    {self && <p>회차 시작 때 방에 있으면 자동으로 호명 대상이 돼요.</p>}
    <VoicePreview />
  </section>
}
