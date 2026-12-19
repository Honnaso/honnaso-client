import { useCallback, useEffect, useRef, useState } from 'react'
import { HonnasoStage } from '../HonnasoStage'
import { castFor } from '../content/cast'
import { SpeechStart } from './SpeechStart'
import { Encore } from './Encore'
import { StopRequest } from './StopRequest'
import { Reactions } from './Reactions'
import { Link, Navigate } from 'react-router-dom'
import { Chat } from './Chat'
import { RoundStart } from './RoundStart'
import { Empathy } from './Empathy'
import { useRoom } from '../room/RoomProvider'
import { useStageClock } from '../room/useStageClock'
import { GameDialog } from './GameDialog'
import { useLiveVoice } from '../voice/LiveVoice'
import { useAction } from '../room/useAction'
import { speakKorean } from '../voice/speech'

export function Stage() {
  const { room, self, connected, request, receivedAt, santaSpeaking, sound } = useRoom()
  const action = useAction()
  const { speakingId, message, connectionFailed, retry, resumePlayback } = useLiveVoice()
  const [chatOpen, setChatOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 720)
  const chatToggle = useRef<HTMLButtonElement>(null)
  const chatClose = useRef<HTMLButtonElement>(null)
  function toggleChat(open: boolean) {
    setChatOpen(open)
    window.requestAnimationFrame(() => (open ? chatClose : chatToggle).current?.focus({ preventScroll: true }))
  }
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 720px)')
    const sync = () => setChatOpen(wide.matches)
    wide.addEventListener('change', sync)
    return () => wide.removeEventListener('change', sync)
  }, [])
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
  const santa = room?.santa
  const santaLine = santa && santa.turn === turn && santa.intent !== 'card_prompt'
    && !(speaking && santa.intent === 'speaker_start') ? santa.text : null
  useEffect(() => {
    if (mine && calling && window.innerWidth < 720) setChatOpen(false)
  }, [mine, calling])
  const clock = useStageClock(room, receivedAt)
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

  if (!room || !self) return <GameDialog title="무대">
    <p role="status">{connected ? '방에 다시 입장해 주세요.' : '무대에 연결하고 있어요. 잠시만 기다려 주세요.'}</p>
    <Link className="secondary-action" to="/">첫 화면으로</Link>
  </GameDialog>
  if (room.phase === 'finale' || room.phase === 'ended') return <Navigate to="/results" replace />

  return <section className="live-grid game-live" data-phase={room?.phase}>
    <h1 className="sr-only">무대</h1>
    <HonnasoStage cast={castFor(speaker?.character)}
      nickname={speaker ? speaker.nickname + (speaker.isExample ? ' (예시)' : '') : '발표 대기'}
      clock={clock}
      status={empathy ? '발표 종료' : speaking ? '● ON AIR' : calling ? '호명 중' : '발표 대기'}
      active={santaSpeaking ? 'santa' : speakingId || exampleSpeaking ? 'speaker' : 'none'} cheer={cheer}
      santaLine={santaLine} />
    <div className="stage-topic" role="status">
      {empathy ? <p>발표가 끝났어요. 공감 시간이 끝나면 산타가 진행을 이어가요.</p> : stage?.topic ? <h2>{stage.topic.text}</h2> : <p>{room?.phase === 'lobby' ? '두 명부터 방장이 회차를 시작할 수 있어요.' : '아직 발표자가 없어요.'}</p>}
    </div>
    {!chatOpen && <button ref={chatToggle} className="chat-open" type="button" aria-expanded={false} aria-controls="game-chat" onClick={() => toggleChat(true)}>방청석</button>}
    <div className="game-chat" id="game-chat" hidden={!chatOpen} onKeyDown={event => {
      if (event.key === 'Escape') toggleChat(false)
    }}>
      <button ref={chatClose} className="chat-close" type="button" aria-label="방청석 닫기" aria-controls="game-chat" onClick={() => toggleChat(false)}>×</button>
      <Chat visible={chatOpen} />
    </div>
    <div className="stage-controls" key={turn}>
      <RoundStart />
      {message && <p role="alert">{message}</p>}
      {speaking && !mine && connectionFailed && <button type="button" onClick={retry}>음성 다시 연결</button>}
      {resumePlayback && <button type="button" onClick={resumePlayback}>발표 음성 듣기</button>}
      <Empathy onSent={celebrate} />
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
    {self && greeting && room?.phase === 'lobby' && <p className="game-greeting" role="status">반가워요!</p>}
    {mine && calling && room?.voiceFloor !== 'santa' && stage?.startBy != null && <GameDialog title="내 발표 차례예요" className="call-dialog">
      {speaker && <p className="dialog-lead">{speaker.nickname} 님의 발표 주제</p>}
      <SpeechStart key={turn} turn={turn} startBy={stage.startBy} topic={stage.topic?.text} />
    </GameDialog>}
  </section>
}
