import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import effectIntents from '../content/effect_intents.json'
import { useRoom } from '../room/RoomProvider'
import { speakKorean } from '../voice/speech'

export function Santa() {
  const { room, sound, playCue, setSantaSpeaking } = useRoom()
  const { pathname } = useLocation()
  const played = useRef<string | null>(null)
  const line = pathname === '/solo' || !room || room.santa?.turn !== room.turn ? null : room.santa
  const speaking = room?.voiceFloor === 'speaker' || room?.phase === 'speaking'

  useEffect(() => {
    if (!sound || !line || line.intent === 'card_prompt') return
    const key = line.turn + ':' + line.seq
    if (played.current === key) return
    played.current = key
    if (line.delivery === 'caption') {
      if (effectIntents.includes(line.intent)) playCue(line.intent === 'extend' ? 660 : 440)
      return
    }
    if (!speaking) return speakKorean(line.text, 0.8, setSantaSpeaking)
  }, [sound, line?.turn, line?.seq, line?.delivery, line?.intent, line?.text, speaking, playCue, setSantaSpeaking])

  return null
}

export function SantaCaption() {
  const { room } = useRoom()
  const line = room?.santa?.turn === room?.turn ? room?.santa : null
  return line && line.intent !== 'card_prompt' && <aside className="santa-caption" aria-label="산타 자막" aria-live="polite">
    <strong>산타</strong> {line.text}
  </aside>
}
