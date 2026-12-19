import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'
import type { HostCommand } from '../contract'
import { Chat } from './Chat'

export function HostControls() {
  const { room, self, connected, request } = useRoom()
  const action = useAction()
  if (!room || !room.participants.some(({ id, isHost }) => id === self?.participantId && isHost)) return null
  const commands: { label: string; request: HostCommand; enabled: boolean }[] = [
    { label: '방 열기', request: { type: 'open_room' }, enabled: true },
    { label: '회차 시작', request: { type: 'start_round' }, enabled: room.phase === 'lobby' && room.voiceFloor !== 'santa' },
    { label: '강제 음소거', request: { type: 'force_mute', turn: room.turn }, enabled: room.phase === 'speaking' },
    { label: '다음 순서', request: { type: 'next', turn: room.turn }, enabled: Boolean(room.stage) },
    { label: '발표 마감', request: { type: 'close_speeches' }, enabled: room.phase !== 'ended' },
    { label: '회차 종료', request: { type: 'end_round' }, enabled: room.phase !== 'ended' },
  ]
  return <>
    <p>운영자로 입장했어요.</p>
    <div className="actions">{commands.map((command) => <button key={command.request.type}
      disabled={!connected || action.busy || !command.enabled}
      onClick={() => void action.run(() => request('host:command', command.request))}>{command.label}</button>)}</div>
    {room.phase === 'lobby' && room.voiceFloor === 'santa' && <p role="status">산타 안내가 끝나면 회차를 시작할 수 있어요.</p>}
    {action.error && <p role="alert">{action.error}</p>}
    <Chat />
  </>
}
