import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { roomError, useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'
import { useRemaining } from '../room/useRemaining'
import { useLiveVoice } from '../voice/LiveVoice'
import { prepareShiftedVoice } from '../voice/prepareShiftedVoice'

export function SpeechStart({ turn, startBy, topic }: { turn: number; startBy: number; topic?: string }) {
  const { room, connected, socket, request, receivedAt, voiceToken } = useRoom()
  const { hold, confirm, discard } = useLiveVoice()
  const serverTime = room?.serverTime ?? 0
  const remaining = useRemaining(startBy, serverTime, receivedAt)
  const blocked = !connected || !socket || room?.voiceFloor !== null
  const deadline = receivedAt + startBy - serverTime
  const eligibility = useRef({ blocked, deadline })
  const active = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const redraw = useAction()

  useLayoutEffect(() => {
    eligibility.current = { blocked, deadline }
  }, [blocked, deadline])

  useLayoutEffect(() => () => active.current?.abort(), [])

  useEffect(() => {
    if (blocked) {
      active.current?.abort()
      return
    }
    const timer = window.setTimeout(() => active.current?.abort(), Math.max(0, deadline - Date.now()))
    return () => window.clearTimeout(timer)
  }, [blocked, deadline])

  async function start() {
    const canStart = () => !eligibility.current.blocked && Date.now() < eligibility.current.deadline
    if (active.current || sent || !canStart() || document.hidden) return
    const session = new AbortController()
    active.current = session
    setBusy(true)
    setError('')
    const stopWhenHidden = () => { if (document.hidden) session.abort() }
    document.addEventListener('visibilitychange', stopWhenHidden)
    let handedOff = false
    try {
      const { track } = await prepareShiftedVoice(session.signal, () => {
        setError('음성 변조가 중단됐어요.')
        session.abort()
      })
      if (session.signal.aborted || !canStart() || track.readyState !== 'live') return
      if (voiceToken) {
        hold(turn, track, session)
        // Capture ownership moves to the room before a successful reply can unmount this screen.
        active.current = null
      }
      const ack = await request('speech:start', { turn })
      if (session.signal.aborted) return
      if (ack.ok) {
        handedOff = Boolean(voiceToken)
        if (handedOff) confirm(session)
        setSent(true)
      } else {
        setError(roomError(ack.error))
      }
    } catch {
      if (!session.signal.aborted) setError('마이크 권한을 확인해 주세요. 음성 변조를 준비하지 못했어요.')
    } finally {
      if (!handedOff) {
        discard(session)
        session.abort()
      }
      document.removeEventListener('visibilitychange', stopWhenHidden)
      if (active.current === session) {
        active.current = null
      }
      setBusy(false)
    }
  }

  if (remaining <= 0) return <p role="status">시작 시간이 지났어요. 다음 호명을 기다려 주세요.</p>
  if (!revealed) return <div className="speech-start">
    <p className="call-clock">발표 시작까지 <span role="timer">{remaining}초</span></p>
    <button className="primary-action" type="button" onClick={() => setRevealed(true)}>주제 뽑기</button>
  </div>
  return <div className="speech-start">
    <p className="call-clock">발표 시작까지 <span role="timer">{remaining}초</span></p>
    {topic && <h2>{topic}</h2>}
    <p>발표 시작을 누르기 전까지 마이크는 꺼져 있어요.</p>
    {!voiceToken && <p role="status">음성 서버 연결 정보가 없어요. 지금 시작하면 발표 시간만 흐르고 음성은 전송되지 않아요.</p>}
    <button className="primary-action" type="button" disabled={blocked || busy || sent || redraw.busy} onClick={() => void start()}>
      {sent ? '발표 시작 요청 완료' : busy ? '음성 변조 준비 중' : '발표 시작'}
    </button>
    {room?.stage?.topic && !room.stage.topicRedrawn && <button type="button"
      disabled={blocked || busy || sent || redraw.busy}
      onClick={() => void redraw.run(() => request('topic:redraw', { turn }))}>주제 다시 뽑기</button>}
    {redraw.error && <p role="alert">{redraw.error}</p>}
    {error && <>
      <p role="alert">{error}</p>
      <Link to="/solo">혼자 체험하기</Link>
    </>}
  </div>
}
