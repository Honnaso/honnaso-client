import { useCallback, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useRoom } from '../room/RoomProvider'
import { VoicePreview } from '../voice/VoicePreview'
import { useAction } from '../room/useAction'
import { CardEditor } from './CardEditor'
import { SantaCaption } from './Santa'
import { GameDialog } from './GameDialog'
import { mockMode } from '../config'

export function Lobby() {
  const { room, self, connected, request, enteredDuringRound } = useRoom()
  const card = useAction()
  const [cardFinished, setCardFinished] = useState(false)
  const [sealing, setSealing] = useState(false)
  const me = room?.participants.find(({ id }) => id === self?.participantId)
  const onStage = room?.phase === 'calling' || room?.phase === 'speaking' || room?.phase === 'empathy'
  const audienceOnly = self && enteredDuringRound && room?.stage?.speakerId !== self.participantId
    && !room?.queue.includes(self.participantId)

  const finishCard = useCallback(() => {
    setCardFinished(true)
    setSealing(false)
  }, [])

  async function submitCard(text: string) {
    setSealing(true)
    const accepted = mockMode || await card.run(() => request('card:submit', { text }))
    if (!accepted) setSealing(false)
    return accepted
  }

  if (onStage && !audienceOnly) return <Navigate to="/stage" replace />
  if (room?.phase === 'finale' || room?.phase === 'ended') return <Navigate to="/results" replace />

  if (self && room?.phase === 'lobby' && !cardFinished && (sealing || !self.cardSubmitted)) {
    return <GameDialog title="당신의 TMI를 알려주시오!" className="card-dialog">
      <p className="dialog-lead">오늘의 공감왕에게 익명으로 전달될<br />크리스마스 카드를 작성해 주세요.</p>
      <CardEditor submit={submitCard} onSealed={finishCard} error={card.error} />
    </GameDialog>
  }

  return <GameDialog title={me ? me.nickname + ' 님, 어서와요!' : '대기실'}>
    {!self ? <Link className="primary-action" to="/">첫 화면에서 방에 입장하기</Link> : <>
      <p>{audienceOnly ? '이미 시작된 회차예요. 관객으로 무대에 입장해요.' : '음성을 테스트하고 무대로 이동해요.'}</p>
      <VoicePreview />
      {connected && <Link className="primary-action" to="/stage">입장하기</Link>}
      {room?.phase === 'lobby' && <SantaCaption />}
    </>}
  </GameDialog>
}
