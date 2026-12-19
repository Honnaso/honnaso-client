import { useCallback, useEffect, useRef, useState } from 'react'
import { HonnasoStage, stageClock } from '../HonnasoStage'
import { castFor } from '../content/cast'
import { SpeechStart } from './SpeechStart'
import { Encore } from './Encore'
import { StopRequest } from './StopRequest'
import { Reactions } from './Reactions'
import { Navigate } from 'react-router-dom'
import { Chat } from './Chat'
import { RoundStart } from './RoundStart'
import { Empathy } from './Empathy'
import { useRoom } from '../room/RoomProvider'
import { useRemaining } from '../room/useRemaining'
import { GameDialog } from './GameDialog'
import { useLiveVoice } from '../voice/LiveVoice'
import { useAction } from '../room/useAction'
import { speakKorean } from '../voice/speech'

export function Stage() {
  const { room, self, connected, request, receivedAt, santaSpeaking, sound } = useRoom()
  const action = useAction()
  const { speakingId } = useLiveVoice()
  const [chatOpen, setChatOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 720)
  const [greeting, setGreeting] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setGreeting(false), 2600)
    return () => window.clearTimeout(timer)
  }, [])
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
  // 라이브 방의 예시(봇) 발표: 혼자 체험과 같이 브라우저 내장 음성으로 원고를 읽는다 (D-23, 시연 모드 DEMO_BOTS)
  const exampleScript = speaking && speaker?.isExample ? stage?.exampleScript ?? null : null
  const [exampleSpeaking, setExampleSpeaking] = useState(false)
  useEffect(() => {
    setExampleSpeaking(false)
    if (exampleScript && sound) return speakKorean(exampleScript, 1.2, setExampleSpeaking)
  }, [exampleScript, sound, turn])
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

  return <section className="live-grid game-live">
    <h1 className="sr-only">무대</h1>
    <HonnasoStage cast={castFor(speaker?.character)}
      nickname={speaker ? speaker.nickname + (speaker.isExample ? ' (예시)' : '') : '발표 대기'}
      clock={speaking || empathy ? stageClock(remaining) : undefined}
      status={empathy ? '공감 마감 중' : speaking ? '● ON AIR' : '발표 대기'}
      active={santaSpeaking ? 'santa' : speakingId || exampleSpeaking ? 'speaker' : 'none'} cheer={cheer}
      santaLine={room?.santa && room.santa.turn === room.turn ? room.santa.text : null} />
    <div className="stage-topic">
      {stage?.topic ? <h2>{stage.topic.text}</h2> : <p>{room?.phase === 'lobby' ? '두 명부터 방장이 회차를 시작할 수 있어요.' : '아직 발표자가 없어요.'}</p>}
    </div>
    {!chatOpen && <button className="chat-open" type="button" aria-expanded={false} aria-controls="game-chat" onClick={() => setChatOpen(true)}>방청석</button>}
    <div className="game-chat" id="game-chat" hidden={!chatOpen}>
      <button className="chat-close" type="button" aria-label="방청석 닫기" aria-controls="game-chat" onClick={() => setChatOpen(false)}>×</button>
      <Chat />
    </div>
    <div className="stage-controls">
      <RoundStart />
      <Empathy key={turn} onSent={celebrate} />
      {exampleScript && <p className="broadcast-caption example-script"><strong>{speaker?.nickname ?? '예시 발표'}</strong>{exampleScript}</p>}
      {mine && speaking && <>
        <p>내 발표 중</p>
        <button className="primary-action" disabled={disabled} onClick={() => void action.run(() => request('speech:end', { turn }))}>발표 끝내기</button>
      </>}
      <Reactions onReaction={celebrate} />
      <Encore />
      <StopRequest />
      {action.error && <p role="alert">{action.error}</p>}
    </div>
    {self && greeting && !mine && <p className="game-greeting" role="status">반가워요!</p>}
    {mine && calling && room?.voiceFloor !== 'santa' && stage?.startBy != null && <GameDialog title="내 차례예요. 주제 뽑기">
      {speaker && <p>{speaker.nickname} 님, 준비되면 발표를 시작하세요.</p>}
      <SpeechStart key={turn} turn={turn} startBy={stage.startBy} topic={stage.topic?.text} />
    </GameDialog>}
  </section>
}
