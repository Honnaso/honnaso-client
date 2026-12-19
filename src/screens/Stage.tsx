import { Encore } from './Encore'
import { StopRequest } from './StopRequest'
import { Reactions } from './Reactions'
import { Navigate } from 'react-router-dom'
import { Chat } from './Chat'
import { Empathy } from './Empathy'
import { useRoom } from '../room/RoomProvider'
import { useRemaining } from '../room/useRemaining'
import { useAction } from '../room/useAction'

export function Stage() {
  const { room, self, connected, request, receivedAt } = useRoom()
  const action = useAction()
  const stage = room?.stage
  const speaker = room?.participants.find((person) => person.id === stage?.speakerId)
  const mine = Boolean(stage && self?.participantId === stage.speakerId)
  const calling = room?.phase === 'calling'
  const disabled = !connected || action.busy
  const turn = room?.turn ?? 0

  const speaking = room?.phase === 'speaking'
  const remaining = useRemaining(speaking ? stage?.endsAt ?? null : null, room?.serverTime ?? 0, receivedAt)

  if (room?.phase === 'finale' || room?.phase === 'ended') return <Navigate to="/results" replace />
  return <section>
    <h1>무대</h1>
    {stage?.topic && (calling || room?.phase === 'speaking') && <blockquote>{stage.topic.text}</blockquote>}
    {speaker && <p>{speaker.nickname}{speaker.isExample && ' (예시)'}</p>}
    {!stage && <p>아직 발표자가 없어요.</p>}
    {mine && calling && !stage?.accepted && <>
      <button disabled={disabled} onClick={() => void action.run(() => request('call:accept', { turn }))}>수락</button>
      <button disabled={disabled} onClick={() => void action.run(() => request('call:pass', { turn }))}>패스</button>
    </>}
    {mine && calling && stage?.accepted && !stage.topicRedrawn &&
      <button disabled={disabled} onClick={() => void action.run(() => request('topic:redraw', { turn }))}>주제 다시 뽑기</button>}
    {speaking && <p>남은 시간 {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p>}
    {mine && speaking && <button disabled={disabled} onClick={() => void action.run(() => request('speech:end', { turn }))}>발표 종료</button>}
    <Chat />
    <Reactions />
    <StopRequest />
    <Encore />
    <Empathy />
    {action.error && <p role="alert">{action.error}</p>}
  </section>
}
