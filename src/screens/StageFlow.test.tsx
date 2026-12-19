import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import type { PublicState } from '../contract'
import { mockRoom } from '../mock/state'
import { useStageClock } from '../room/useStageClock'
import { SpeechStart } from './SpeechStart'

const room: PublicState = {
  ...mockRoom, serverTime: 1000, phase: 'calling', turn: 3,
  stage: {
    speakerId: 'first', topic: null, topicRedrawn: false, startBy: 31000, startedAt: 1000,
    endsAt: 61000, empathyClosesAt: 11000, encoreCount: 0, encoreDeclined: false, exampleScript: null,
  },
}
const receivedAt = 900000
const state = { room, connected: true, socket: {}, receivedAt, voiceToken: { turn: 3 }, request: vi.fn() }
const voice = { voiceReady: true, connectionFailed: false }
vi.mock('../room/RoomProvider', () => ({ useRoom: () => state }))
vi.mock('../voice/LiveVoice', () => ({ useLiveVoice: () => voice }))

afterEach(() => {
  vi.useRealTimers()
  voice.voiceReady = true
  voice.connectionFailed = false
})

function renderCall() {
  return renderToStaticMarkup(<SpeechStart turn={3} startBy={31000} topic="내가 꿈꾸는 크리스마스" />)
}

test('호명 후 서버 주제와 시작 버튼을 바로 보여주고 시간 초과 시 시작을 닫는다', () => {
  vi.useFakeTimers().setSystemTime(receivedAt)
  const html = renderCall()
  expect(html).toContain('<h2>내가 꿈꾸는 크리스마스</h2>')
  expect(html).toMatch(/<button[^>]*>발표 시작</)
  expect(html).not.toMatch(/뽑기|다시 뽑|disabled/)
  expect(state.request).not.toHaveBeenCalled()
  vi.setSystemTime(receivedAt + 30000)
  expect(renderCall()).not.toContain('<button')
})

test('음성 토큰이 있으면 연결이 끝날 때까지 시작을 막고 실패 시 재시도할 수 있다', () => {
  vi.useFakeTimers().setSystemTime(receivedAt)
  voice.voiceReady = false
  expect(renderCall()).toMatch(/disabled="">발표 시작</)
  voice.connectionFailed = true
  expect(renderCall()).toContain('음성 다시 연결')
  expect(renderCall()).toMatch(/disabled="">발표 시작</)
})

function Clock({ phase }: { phase: PublicState['phase'] }) {
  return <>{useStageClock({ ...room, phase }, receivedAt)}</>
}

test('발표 중에는 발표 마감만 사용하고 공감 전환은 서버 상태를 기다린다', () => {
  vi.useFakeTimers().setSystemTime(receivedAt)
  const show = (phase: PublicState['phase']) => renderToStaticMarkup(<Clock phase={phase} />)
  expect(show('calling')).toBe('')
  expect(show('speaking')).toBe('발표 01:00')
  expect(show('empathy')).toBe('공감 00:10')
  vi.setSystemTime(receivedAt + 10000)
  expect(show('speaking')).toBe('발표 00:50')
  expect(show('empathy')).toBe('공감 00:00')
  vi.setSystemTime(receivedAt + 61000)
  expect(show('speaking')).toBe('발표 00:00')
  expect(show('finale')).toBe('')
})
