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
  const mine = leader.id === self.participantId
  return <div className="round-start">
    <p role="status">방장 · {mine ? '나' : leader.nickname}　참가자 {players.length}명
      {players.length < 2 ? ' · 2명부터 시작할 수 있어요.' : !mine && ' · 방장이 시작하면 산타가 발표자를 불러요.'}
    </p>
    {mine && <button className="primary-action" type="button" disabled={!connected || players.length < 2 || action.busy}
      onClick={() => void action.run(() => request('host:command', { type: 'start_round' }))}>
      {action.busy ? '시작 중…' : '회차 시작하기'}
    </button>}
    {mine && action.error && <p role="alert">{action.error}</p>}
  </div>
}
