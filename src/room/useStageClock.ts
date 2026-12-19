import type { PublicState } from '../contract'
import { stageClock } from '../HonnasoStage'
import { useRemaining } from './useRemaining'

export function stageTimer(room: PublicState | null) {
  if (room?.phase === 'speaking' && room.stage?.endsAt != null) {
    return { label: '발표', deadline: room.stage.endsAt }
  }
  if (room?.phase === 'empathy' && room.stage?.empathyClosesAt != null) {
    return { label: '공감', deadline: room.stage.empathyClosesAt }
  }
  return null
}

export function useStageClock(room: PublicState | null, receivedAt: number) {
  const timer = stageTimer(room)
  const seconds = useRemaining(timer?.deadline ?? null, room?.serverTime ?? 0, receivedAt)
  return timer ? timer.label + ' ' + stageClock(seconds) : undefined
}
