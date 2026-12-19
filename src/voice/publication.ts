import type { PublicState, VoiceToken } from '../contract'

export function mayPublish(
  room: PublicState | null,
  participantId: string | undefined,
  token: VoiceToken | null,
  turn: number,
) {
  return Boolean(participantId
    && room?.phase === 'speaking'
    && room.turn === turn
    && room.voiceFloor === 'speaker'
    && room.stage?.speakerId === participantId
    && token?.canPublish
    && token.turn === turn)
}
