import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { io, type Socket } from 'socket.io-client'
import { mockMode, serverUrl } from '../config'
import type { Ack, ClientToServerEvents, JoinRequest, PublicState, SelfState, ServerToClientEvents, ErrorCode, TmiCard, VoiceToken } from '../contract'
import { mockRoom, mockSelf } from '../mock/state'

type RoomSocket = Socket<ServerToClientEvents, ClientToServerEvents>
type Request = <K extends keyof ClientToServerEvents>(
  event: K, payload: Parameters<ClientToServerEvents[K]>[0],
) => Promise<Parameters<Parameters<ClientToServerEvents[K]>[1]>[0]>

type RoomContextValue = {
  room: PublicState | null
  self: SelfState | null
  rewardCards: TmiCard[]
  receivedAt: number
  connected: boolean
  sound: boolean
  voiceToken: VoiceToken | null
  santaSpeaking: boolean
  setSantaSpeaking: (speaking: boolean) => void
  enteredDuringRound: boolean
  enableSound: () => void
  playCue: (frequency: number) => void
  join: (payload: JoinRequest) => Promise<Ack<SelfState>>
  request: Request
  socket: RoomSocket | null
}

const RoomContext = createContext<RoomContextValue | null>(null)

export function RoomProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [socket, setSocket] = useState<RoomSocket | null>(null)
  const [room, setRoom] = useState<PublicState | null>(null)
  const [rewardCards, setRewardCards] = useState<TmiCard[]>([])
  const [self, setSelf] = useState<SelfState | null>(null)
  const [receivedAt, setReceivedAt] = useState(0)
  const latestRev = useRef(-1)
  const [connected, setConnected] = useState(false)
  const [voiceToken, setVoiceToken] = useState<VoiceToken | null>(null)
  const [sound, setSound] = useState(false)
  const [santaSpeaking, setSantaSpeaking] = useState(false)
  const [enteredDuringRound, setEnteredDuringRound] = useState(false)
  const pendingEntry = useRef<{ phase?: PublicState['phase'] } | null>(null)
  const entryAfterAck = useRef(false)
  const session = useRef<JoinRequest | null>(null)
  const clock = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (mockMode || !serverUrl) return
    const client: RoomSocket = io(serverUrl, { autoConnect: false })
    client.on('connect', () => {
      const previous = session.current
      if (!previous) {
        setConnected(true)
        return
      }
      client.timeout(5000).emit('room:join', previous, (error, ack) => {
        if (error || !ack.ok) {
          session.current = null
          setRoom(null)
          setSelf(null)
        } else {
          setSelf(ack.data)
        }
        setConnected(client.connected)
      })
    })
    client.on('disconnect', () => {
      latestRev.current = -1
      setConnected(false)
      setVoiceToken(null)
      setRewardCards([])
      setRoom(null)
      setSelf(null)
    })
    client.on('room:state', (next) => {
      if (next.rev <= latestRev.current) return
      latestRev.current = next.rev
      setReceivedAt(Date.now())
      if (pendingEntry.current) pendingEntry.current.phase ??= next.phase
      if (entryAfterAck.current) {
        entryAfterAck.current = false
        setEnteredDuringRound(next.phase !== 'lobby')
      }
      if (next.phase === 'lobby') setEnteredDuringRound(false)
      if (next.phase === 'lobby') setRewardCards([])
      setRoom(next)
    })
    client.on('self:state', setSelf)
    client.on('voice:token', (next) => {
      setVoiceToken((previous) => previous && previous.turn > next.turn ? previous : next)
    })
    client.on('reward:cards', ({ cards }) => setRewardCards(cards))
    setSocket(client)
    client.connect()
    return () => {
      client.removeAllListeners()
      client.disconnect()
    }
  }, [])

  // 홈으로 돌아가거나 혼자 체험으로 이동할 때 이전 방의 자리와 방장 권한을 반납한다.
  useEffect(() => {
    if (!socket || !session.current || (pathname !== '/' && pathname !== '/solo')) return
    session.current = null
    entryAfterAck.current = false
    socket.disconnect()
    socket.connect()
  }, [pathname, socket])

  useEffect(() => () => { void clock.current?.close().catch(() => {}) }, [])

  const request: Request = async (event, payload) => {
    if (!socket?.connected || !connected) throw new Error('서버에 연결 중이에요.')
    // Socket.IO's variadic overload cannot infer the payload and ack from a generic event key.
    const emit = socket.timeout(5000).emitWithAck.bind(socket) as Request
    return emit(event, payload)
  }

  async function join(payload: JoinRequest): Promise<Ack<SelfState>> {
    if (mockMode) {
      setRoom({ ...mockRoom, serverTime: Date.now(), mode: payload.mode, roomCode: payload.mode === 'live' ? payload.roomCode : null })
      setEnteredDuringRound(false)
      setSelf(mockSelf)
      return { ok: true, data: mockSelf }
    }
    const entry: { phase?: PublicState['phase'] } = {}
    pendingEntry.current = entry
    let ack: Ack<SelfState>
    try {
      ack = await request('room:join', payload)
    } finally {
      pendingEntry.current = null
    }
    if (ack.ok) {
      entryAfterAck.current = entry.phase === undefined
      setEnteredDuringRound(entry.phase !== undefined && entry.phase !== 'lobby')
      session.current = payload.mode === 'live'
        ? { mode: 'live', roomCode: payload.roomCode, sessionToken: ack.data.sessionToken }
        : { mode: 'solo', sessionToken: ack.data.sessionToken }
      setSelf(ack.data)
    }
    return ack
  }

  function enableSound() {
    if ('speechSynthesis' in window) window.speechSynthesis.resume()
    try {
      clock.current ??= new AudioContext()
      void clock.current.resume().catch(() => {})
    } catch {
      // Captions remain usable when the audio engine is unavailable.
    }
    setSound(true)
  }

  const playCue = useCallback((frequency: number) => {
    const context = clock.current
    if (!context || context.state !== 'running') return
    const tone = context.createOscillator()
    const volume = context.createGain()
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.07, context.currentTime)
    volume.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16)
    tone.connect(volume).connect(context.destination)
    tone.start()
    tone.stop(context.currentTime + 0.17)
  }, [])

  return <RoomContext.Provider value={{ room, self, socket, rewardCards, receivedAt, connected: mockMode || connected, sound, voiceToken, santaSpeaking, setSantaSpeaking, enteredDuringRound, enableSound, playCue, join, request }}>{children}</RoomContext.Provider>
}

export function useRoom() {
  const value = useContext(RoomContext)
  if (!value) throw new Error('RoomProvider is required')
  return value
}

export function roomError(code: ErrorCode): string {
  if (code === 'not_joined') return '방 연결이 끊겼어요. 첫 화면에서 다시 입장해 주세요.'
  if (code === 'rate_limited') return '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.'
  if (code === 'invalid_input') return '요청 형식이 올바르지 않아요. 새로고침 후 다시 시도해 주세요.'
  if (code === 'not_allowed') return '이 작업을 할 권한이 없어요.'
  if (code === 'invalid_code') return '방 코드를 확인해 주세요.'
  if (code === 'room_full') return '방이 가득 찼어요.'
  if (code === 'filtered') return '실명이나 연락처 등 개인정보를 빼 주세요.'
  if (code === 'wrong_phase' || code === 'stale_turn') return '이 요청을 보낼 수 있는 시간이 지났어요.'
  if (code === 'duplicate') return '이미 보냈어요.'
  return '요청을 처리할 수 없어요.'
}
