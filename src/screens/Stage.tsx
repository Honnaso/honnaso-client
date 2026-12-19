import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function Stage() {
  const { room, self, connected, request } = useRoom()
  const action = useAction()
  const stage = room?.stage
  const speaker = room?.participants.find((person) => person.id === stage?.speakerId)
  const mine = Boolean(stage && self?.participantId === stage.speakerId)
  const calling = room?.phase === 'calling'
  const disabled = !connected || action.busy
  const turn = room?.turn ?? 0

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
    {action.error && <p role="alert">{action.error}</p>}
  </section>
}
