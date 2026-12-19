import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Room, Track, RemoteTrack } from 'livekit-client'
import { useLocation } from 'react-router-dom'
import { useRoom } from '../room/RoomProvider'
import type { VoiceToken } from '../contract'
import { mayPublish } from './publication'

type Attempt = {
  turn: number
  track: MediaStreamTrack
  controller: AbortController
  timer: number
  published: boolean
}
type Connection = { room: Room; token: VoiceToken; microphone: Track.Source }
type Inbound = { track: RemoteTrack; participantId: string }

const VoiceContext = createContext<{
  speakingId: string | null
  message: string
  voiceReady: boolean
  connectionFailed: boolean
  retry: () => void
  resumePlayback: (() => void) | null
  hold: (turn: number, track: MediaStreamTrack, controller: AbortController) => void
  confirm: (controller: AbortController) => void
  discard: (controller: AbortController) => void
} | null>(null)

export function LiveVoice({ children }: { children: ReactNode }) {
  const { room, self, voiceToken, connected, sound, request } = useRoom()
  const onStage = useLocation().pathname === '/stage'
  const [connection, setConnection] = useState<Connection | null>(null)
  const [retries, setRetries] = useState(0)
  const [connectionFailed, setConnectionFailed] = useState(false)
  const [activeSpeakers, setActiveSpeakers] = useState<string[]>([])
  const [inbound, setInbound] = useState<Inbound[]>([])
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [confirmed, setConfirmed] = useState<AbortController | null>(null)
  const [message, setMessage] = useState('')
  const [needsPlayback, setNeedsPlayback] = useState(false)
  const current = useRef<Attempt | null>(null)
  const liveState = useRef({ room, self, connected, request, onStage })

  const stop = useCallback((capture: Attempt) => {
    if (current.current !== capture) return
    current.current = null
    window.clearTimeout(capture.timer)
    capture.controller.abort()
    setAttempt(null)
    setConfirmed(null)
  }, [])

  const fail = useCallback((capture: Attempt, reason: string) => {
    if (current.current !== capture) return
    stop(capture)
    setMessage(reason)
    const latest = liveState.current
    if (latest.connected && latest.room?.phase === 'speaking' && latest.room.turn === capture.turn
      && latest.room.stage?.speakerId === latest.self?.participantId) {
      void latest.request('speech:end', { turn: capture.turn }).catch(() => {})
    }
  }, [stop])

  useLayoutEffect(() => {
    liveState.current = { room, self, connected, request, onStage }
    const capture = current.current
    if (!capture) return
    if (!onStage && connected && room?.phase === 'speaking' && room.turn === capture.turn) {
      fail(capture, '무대를 나가 음성 송출을 중지했어요.')
    } else if (!connected || !room || room.turn !== capture.turn
      || room.stage?.speakerId !== self?.participantId
      || (room.phase !== 'calling' && (room.phase !== 'speaking' || room.voiceFloor !== 'speaker'))) {
      stop(capture)
    }
  }, [room, self, connected, request, onStage, fail, stop])

  function hold(turn: number, track: MediaStreamTrack, controller: AbortController) {
    if (current.current) stop(current.current)
    setMessage('')
    const capture = {
      turn, track, controller, published: false,
      timer: window.setTimeout(() => fail(capture, '음성 서버에 연결하지 못해 발표를 중지했어요.'), 8000),
    }
    current.current = capture
    controller.signal.addEventListener('abort', () => fail(capture, '음성 변조가 중단됐어요.'), { once: true })
    setAttempt(capture)
  }

  function confirm(controller: AbortController) {
    if (current.current?.controller === controller) setConfirmed(controller)
  }

  function discard(controller: AbortController) {
    if (current.current?.controller === controller) stop(current.current)
  }

  useEffect(() => {
    if (attempt?.published && voiceToken?.turn === attempt.turn && !voiceToken.canPublish) {
      fail(attempt, '발행 권한이 회수돼 음성 송출을 중지했어요.')
    }
  }, [attempt, voiceToken, fail])

  useEffect(() => {
    function stopHidden() {
      if (document.hidden && current.current) fail(current.current, '화면이 숨겨져 음성 송출을 중지했어요.')
    }
    document.addEventListener('visibilitychange', stopHidden)
    return () => {
      document.removeEventListener('visibilitychange', stopHidden)
      if (current.current) stop(current.current)
    }
  }, [fail, stop])

  const voiceEnabled = connected && Boolean(self) && room?.mode === 'live'
  useEffect(() => {
    if (!voiceToken || !voiceEnabled) {
      setConnectionFailed(false)
      return
    }
    let transport: Room | undefined
    let cancelled = false
    setConnectionFailed(false)
    setInbound([])
    setActiveSpeakers([])
    setNeedsPlayback(false)

    const lost = () => {
      if (cancelled) return
      setConnectionFailed(true)
      if (current.current) fail(current.current, '음성 연결이 끊겨 발표를 중지했어요.')
    }
    async function connectVoice(token: VoiceToken) {
      try {
        const { Room: LiveKitRoom, RoomEvent, Track } = await import('livekit-client')
        if (cancelled) return
        const liveKitRoom = new LiveKitRoom()
        transport = liveKitRoom
        liveKitRoom.on(RoomEvent.ActiveSpeakersChanged, (participants) => {
          if (!cancelled) setActiveSpeakers(participants.filter(({ isSpeaking }) => isSpeaking).map(({ identity }) => identity))
        })
        liveKitRoom.on(RoomEvent.Reconnecting, lost)
        liveKitRoom.on(RoomEvent.Disconnected, lost)
        liveKitRoom.on(RoomEvent.Reconnected, () => {
          if (!cancelled) setConnectionFailed(false)
        })
        liveKitRoom.on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
          if (track.kind !== Track.Kind.Audio || cancelled) return
          setInbound((tracks) => [...tracks.filter((item) => item.track !== track), { track, participantId: participant.identity }])
        })
        liveKitRoom.on(RoomEvent.TrackUnsubscribed, (track) => {
          if (!cancelled) setInbound((tracks) => tracks.filter((item) => item.track !== track))
        })
        await liveKitRoom.connect(token.url, token.token)
        if (cancelled) void liveKitRoom.disconnect(false).catch(() => {})
        else {
          setConnectionFailed(false)
          setConnection({ room: liveKitRoom, token, microphone: Track.Source.Microphone })
        }
      } catch {
        if (cancelled) return
        lost()
      }
    }
    void connectVoice(voiceToken)

    return () => {
      cancelled = true
      setConnection((value) => value?.room === transport ? null : value)
      void transport?.disconnect(false).catch(() => {})
    }
  }, [voiceToken, voiceEnabled, fail, retries])

  useEffect(() => { setMessage('') }, [room?.turn, onStage])
  const retry = () => {
    setConnectionFailed(false)
    setConnection(null)
    setRetries(value => value + 1)
  }
  const voiceReady = Boolean(connection && connection.token === voiceToken && !connectionFailed)

  const allowed = attempt && attempt.controller === confirmed && onStage && connected
    && connection?.token === voiceToken && mayPublish(room, self?.participantId, voiceToken, attempt.turn)

  useEffect(() => {
    if (!allowed || !attempt || !connection || attempt.controller.signal.aborted) return
    let cancelled = false
    const { track } = attempt
    const participant = connection.room.localParticipant
    const unpublish = () => { void participant.unpublishTrack(track, false).catch(() => {}) }
    attempt.controller.signal.addEventListener('abort', unpublish, { once: true })
    void participant.publishTrack(track, { source: connection.microphone }).then(() => {
      if (cancelled || attempt.controller.signal.aborted) unpublish()
      else {
        attempt.published = true
        window.clearTimeout(attempt.timer)
      }
    }).catch(() => {
      if (!cancelled) fail(attempt, '변조된 음성을 송출하지 못해 발표를 중지했어요.')
    })
    return () => {
      cancelled = true
      attempt.controller.signal.removeEventListener('abort', unpublish)
      unpublish()
    }
  }, [allowed, attempt, connection, fail])

  const audible = sound && voiceEnabled && onStage && room?.phase === 'speaking' && room.voiceFloor === 'speaker'
    && connection?.token === voiceToken
    ? inbound.filter(({ participantId }) => participantId === room.stage?.speakerId && participantId !== self?.participantId)
    : []

  const stageSpeaker = room?.stage?.speakerId
  const speakingId = onStage && room?.voiceFloor === 'speaker' && room.phase === 'speaking' && stageSpeaker
    && connection?.token === voiceToken && activeSpeakers.includes(stageSpeaker)
    && (stageSpeaker === self?.participantId || (audible.length > 0 && !needsPlayback))
    ? stageSpeaker : null

  const resumePlayback = audible.length > 0 && needsPlayback ? () => {
    void connection?.room.startAudio().then(() => setNeedsPlayback(false)).catch(() => {})
  } : null
  return <VoiceContext.Provider value={{ speakingId, message, voiceReady, connectionFailed, retry, resumePlayback, hold, confirm, discard }}>
    {children}
    {audible.map(({ track }) => <ReceivedAudio key={track.sid} track={track} onBlocked={setNeedsPlayback} />)}
  </VoiceContext.Provider>
}

function ReceivedAudio({ track, onBlocked }: { track: RemoteTrack; onBlocked: (blocked: boolean) => void }) {
  const player = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const element = player.current
    if (!element) return
    track.attach(element)
    let cancelled = false
    void element.play().catch(() => { if (!cancelled) onBlocked(true) })
    return () => {
      cancelled = true
      element.pause()
      track.detach(element)
    }
  }, [track, onBlocked])
  return <audio ref={player} />
}

export function useLiveVoice() {
  const context = useContext(VoiceContext)
  if (!context) throw new Error('LiveVoice is required')
  return context
}
