import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function StopRequest() {
  const { room, self, connected, request } = useRoom()
  const action = useAction()
  if (room?.phase !== 'speaking' || !room.stage || !self || self.participantId === room.stage.speakerId) return null
  return <div>
    <button type="button" disabled={!connected || action.busy || self.stopRequested}
      onClick={() => void action.run(() => request('stop:request', { turn: room.turn }))}>
      {self.stopRequested ? '잠깐만요를 보냈어요' : '잠깐만요'}
    </button>
    {action.error && <p role="alert">{action.error}</p>}
  </div>
}
