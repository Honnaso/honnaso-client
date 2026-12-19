import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function Encore() {
  const { room, self, connected, request } = useRoom()
  const action = useAction()
  const stage = room?.stage
  if (room?.phase !== 'speaking' || !stage || !self || stage.encoreDeclined) return null
  const mine = stage.speakerId === self.participantId
  if (mine && stage.encoreCount === 0) return null
  return <div>
    {mine
      ? <button type="button" disabled={!connected || action.busy}
        onClick={() => void action.run(() => request('encore:decline', { turn: room.turn }))}>앵콜 거절</button>
      : <button type="button" disabled={!connected || action.busy || self.encoreRequested}
        onClick={() => void action.run(() => request('encore:request', { turn: room.turn }))}>
        {self.encoreRequested ? '앵콜을 요청했어요' : '앵콜'}
      </button>}
    {action.error && <p role="alert">{action.error}</p>}
  </div>
}
