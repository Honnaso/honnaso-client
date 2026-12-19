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
  const lobby = room?.phase === 'lobby'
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
    // 대기실(입장 직후) 멘트는 자막만 보여주고, 회차가 시작된 뒤 진행 멘트만 읽는다
    if (lobby || speaking) return
    return speakKorean(line.text, 0.9, setSantaSpeaking, 'santa')
  }, [sound, line?.turn, line?.seq, line?.delivery, line?.intent, line?.text, lobby, speaking, playCue, setSantaSpeaking])

  return null
}

export function SantaCaption() {
  const { room } = useRoom()
  const line = room?.santa?.turn === room?.turn ? room?.santa : null
  return line && line.intent !== 'card_prompt' && <aside className="santa-caption" aria-label="산타 자막" aria-live="polite">
    <strong>산타</strong> {line.text}
  </aside>
}
