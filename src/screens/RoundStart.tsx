import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function RoundStart() {
  const { room, self, connected, request } = useRoom()
  const action = useAction()
  if (!self || room?.mode !== 'live' || room.phase !== 'lobby') return null

  // 서버 스냅샷은 입장 순서다. 키로 인증한 전용 운영자는 발표 인원에서 제외한다.
  const players = room.participants.filter(p => p.connected && !p.isHost && !p.isExample)
  const leader = players[0]
  if (!leader) return null
  const position = players.findIndex(player => player.id === self.participantId) + 1
  const mine = position === 1
  return <div className="round-start">
    <div role="status">
      <p><strong>참가자 {players.length}명</strong> · 방장 {leader.nickname}{mine && ' (나)'}</p>
      <p>{players.length < 2 ? '한 명 더 들어오면 시작할 수 있어요.'
        : mine ? '산타가 나부터 입장 순서대로 불러요.'
        : position ? '방장이 시작하면 나는 ' + position + '번째로 발표해요.' : '입장 순서대로 발표해요.'}</p>
    </div>
    {mine && <button className="primary-action" type="button" disabled={!connected || players.length < 2 || action.busy}
      onClick={() => void action.run(() => request('host:command', { type: 'start_round' }))}>
      {action.busy ? '시작 중…' : '회차 시작하기'}
    </button>}
    {mine && action.error && <p role="alert">{action.error}</p>}
  </div>
}
