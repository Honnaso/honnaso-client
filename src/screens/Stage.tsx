import { useCallback, useEffect, useRef, useState } from 'react'
import { HonnasoStage, stageClock } from '../HonnasoStage'
import { castFor } from '../content/cast'
import { SantaCaption } from './Santa'
import { SpeechStart } from './SpeechStart'
import { Encore } from './Encore'
import { StopRequest } from './StopRequest'
import { Reactions } from './Reactions'
import { Navigate } from 'react-router-dom'
import { Chat } from './Chat'
import { Empathy } from './Empathy'
import { useRoom } from '../room/RoomProvider'
import { useRemaining } from '../room/useRemaining'
import { useAction } from '../room/useAction'

export function Stage() {
  const { room, self, connected, request, receivedAt, santaSpeaking } = useRoom()
  const action = useAction()
  const stage = room?.stage
  const speaker = room?.participants.find((person) => person.id === stage?.speakerId)
  const mine = Boolean(stage && self?.participantId === stage.speakerId)
  const calling = room?.phase === 'calling'
  const disabled = !connected || action.busy
  const turn = room?.turn ?? 0

  const speaking = room?.phase === 'speaking'
  const empathy = room?.phase === 'empathy'
  const remaining = useRemaining(
    speaking ? stage?.endsAt ?? null : empathy ? stage?.empathyClosesAt ?? null : null,
    room?.serverTime ?? 0,
    receivedAt,
  )
  const [cheer, setCheer] = useState(false)
  const cheerTimer = useRef<number | undefined>(undefined)
  const celebrate = useCallback(() => {
    window.clearTimeout(cheerTimer.current)
    setCheer(true)
    cheerTimer.current = window.setTimeout(() => setCheer(false), 480)
  }, [])
  useEffect(() => {
    setCheer(false)
    return () => window.clearTimeout(cheerTimer.current)
  }, [turn])

  if (room?.phase === 'finale' || room?.phase === 'ended') return <Navigate to="/results" replace />

  if (mine && calling && stage?.startBy != null) return <section className="show-ticket">
    <p className="ticket-label">03 / YOUR TURN</p>
    <h1>{speaker?.nickname ?? '발표자'} 씨, 나오세요!</h1>
    <p>호명 후 30초 안에 시작하지 않으면 다음 사람으로 넘어가요.</p>
    <div className="call-scene">
      <img src="/honnaso/cast/santa.png" alt="" />
      <SpeechStart key={turn} turn={turn} startBy={stage.startBy} topic={stage.topic?.text} />
    </div>
    <SantaCaption />
  </section>

  return <section className="stage-full">
      <HonnasoStage full cast={castFor(speaker?.character)}
        nickname={speaker ? speaker.nickname + (speaker.isExample ? ' (예시)' : '') : '발표 대기'}
        clock={speaking || empathy ? stageClock(remaining) : undefined}
        status={empathy ? '공감 마감 중' : speaking ? '● ON AIR' : '발표 대기'}
        active={santaSpeaking ? 'santa' : 'none'} cheer={cheer} />
      <div className="stage-top">
        <Chat />
        <div className="stage-topic">
          <p className="show-eyebrow">✦　오늘의 주제</p>
          <h1>{stage?.topic?.text ?? '무대'}</h1>
          {!stage && <p>아직 발표자가 없어요.</p>}
        </div>
      </div>
      <div className="stage-controls">
        <SantaCaption />
        {mine && speaking && <>
          <p>내 발표 중</p>
          <button className="primary-action" disabled={disabled} onClick={() => void action.run(() => request('speech:end', { turn }))}>발표 끝내기</button>
        </>}
        <Reactions onReaction={celebrate} />
        <Empathy />
        <Encore />
        <StopRequest />
        {action.error && <p role="alert">{action.error}</p>}
      </div>
  </section>
}
