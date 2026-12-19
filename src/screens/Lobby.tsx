import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useRoom } from '../room/RoomProvider'
import { VoicePreview } from '../voice/VoicePreview'
import { useAction } from '../room/useAction'
import { CardEditor } from './CardEditor'
import { CastLineup } from './CastLineup'
import { SantaCaption } from './Santa'

export function Lobby() {
  const { room, self, connected, request, socket, enteredDuringRound } = useRoom()
  const card = useAction()
  const [skipped, setSkipped] = useState(false)
  const me = room?.participants.find(({ id }) => id === self?.participantId)
  const onStage = room?.phase === 'calling' || room?.phase === 'speaking' || room?.phase === 'empathy'
  const audienceOnly = self && enteredDuringRound && room?.stage?.speakerId !== self.participantId
    && !room?.queue.includes(self.participantId)
  if (onStage && audienceOnly && !me?.isHost) return <section className="show-ticket">
    <p className="ticket-label">04 / AUDIENCE</p>
    <h1>이번 회차는 관객으로 함께해요</h1>
    <p>시작 후에 들어왔어요. 채팅과 리액션으로 무대를 즐겨 주세요.</p>
    <CastLineup />
    <Link className="primary-action" to="/stage">무대 보기</Link>
  </section>
  if (onStage) return <Navigate to="/stage" replace />
  if (room?.phase === 'finale' || room?.phase === 'ended') return <Navigate to="/results" replace />

  if (self && socket && room?.phase === 'lobby' && !self.cardSubmitted && !skipped) {
    return <section className="show-ticket">
      <p className="ticket-label">01 / SECRET CARD</p>
      <h1>나만 아는 TMI 한 줄</h1>
      <p>오늘의 공감왕에게 익명으로 도착해요.</p>
      <CardEditor submit={(text) => void card.run(() => request('card:submit', { text }))}
        skip={() => setSkipped(true)} busy={card.busy || !connected} error={card.error} />
    </section>
  }

  return <section className="show-ticket">
    <p className="ticket-label">02 / GREEN ROOM</p>
    <h1>{me ? me.nickname + ' 님, 어서 와요!' : '대기실'}</h1>
    {!self ? <p><Link to="/">첫 화면에서 방에 입장해 주세요.</Link></p>
      : <p>시작할 때 모인 모두를 산타가 한 번씩 무작위로 불러요.</p>}
    <CastLineup participants={room?.participants} ownId={self?.participantId} />
    <p>목소리를 바꿔도 알아볼 수 있어요. 녹음과 공유는 삼가 주세요.</p>
    <VoicePreview />
    {self && connected && room?.phase === 'lobby' && <div className="actions">
      <Link className="primary-action" to="/stage">무대 입장</Link>
    </div>}
    <SantaCaption />
  </section>
}
