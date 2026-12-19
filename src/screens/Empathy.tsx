import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function Empathy() {
  const { room, self, connected, request } = useRoom()
  const action = useAction()
  const speakerId = room?.stage?.speakerId
  if (!room || !self || !speakerId || speakerId === self.participantId) return null
  if (room.phase !== 'speaking' && room.phase !== 'empathy') return null
  const given = self.empathyGivenTo.includes(speakerId)
  return <div>
    <button type="button" className="primary-action" aria-pressed={given} disabled={given || action.busy || !connected} onClick={() => void action.run(() => request('empathy:send', { turn: room.turn }))}>
      {given ? '공감했어요' : '공감하기'}
    </button>
    {action.error && <p role="alert">{action.error}</p>}
  </div>
}
