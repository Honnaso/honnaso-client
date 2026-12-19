import { roomError, useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function RoundStart() {
  const { room, self, connected, request } = useRoom()
  const action = useAction(code => {
    if (code === 'not_allowed') return self?.canStartRound === undefined
      ? '서버가 방장 권한을 거부했어요. 운영자에게 서버 업데이트를 확인해 달라고 해 주세요.'
      : '시작 권한이 변경됐어요. 방장과 접속 인원을 다시 확인해 주세요.'
    if (code === 'wrong_phase') return '지금은 회차를 시작할 수 없어요. 대기 상태를 확인해 주세요.'
    return roomError(code)
  })
  if (!self || room?.mode !== 'live' || room.phase !== 'lobby') return null

  // 서버 스냅샷은 입장 순서다. 키로 인증한 전용 운영자는 발표 인원에서 제외한다.
  const players = room.participants.filter(p => p.connected && !p.isHost && !p.isExample)
  const leader = players[0]
  if (!leader) return null
  const position = players.findIndex(player => player.id === self.participantId) + 1
  const mine = position === 1
  const denied = self.canStartRound === false && players.length >= 2
  return <div className="round-start">
    <div role="status">
      <p><strong>참가자 {players.length}명</strong> · 방장 {leader.nickname}{mine && ' (나)'}</p>
      <p>{players.length < 2 ? '한 명 더 들어오면 시작할 수 있어요.'
        : mine && denied ? '서버에서 시작 권한을 받지 못했어요. 방장과 접속 인원을 확인해 주세요.'
        : mine ? '산타가 나부터 입장 순서대로 불러요.'
        : position ? '방장이 시작하면 나는 ' + position + '번째로 발표해요.' : '입장 순서대로 발표해요.'}</p>
    </div>
    {mine && <button className="primary-action" type="button" disabled={!connected || players.length < 2 || denied || action.busy}
      onClick={() => void action.run(() => request('host:command', { type: 'start_round' }))}>
      {action.busy ? '시작 중…' : '회차 시작하기'}
    </button>}
    {mine && action.error && <p role="alert">{action.error}</p>}
  </div>
}
