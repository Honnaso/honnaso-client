export const screens = [
  { path: '/', label: '첫 화면', title: '혼나소', detail: '혼자인 나를 소개하는 크리스마스 토크쇼' },
  { path: '/lobby', label: '대기·신청', title: '대기·신청', detail: '산타가 다음 발표자를 부를 때까지 기다리는 중이에요.' },
  { path: '/stage', label: '무대', title: '무대', detail: '예시 발표 · 혼자라서 눈치 안 보고 해본 일' },
  { path: '/results', label: '결과', title: '결과', detail: '회차가 끝나면 여기에 결과가 표시돼요.' },
  { path: '/solo', label: '혼자 체험', title: '혼자 체험', detail: '예시 발표 관람, 공감, 카드 체험을 위한 화면이에요.' },
  { path: '/admin', label: '운영', title: '운영', detail: '회차 운영 화면입니다. 운영 기능은 서버 인증 연동 후 사용할 수 있어요.' },
] as const

import type { PublicState, SelfState } from '../contract'

export const mockRoom = {
  rev: 0,
  serverTime: 0,
  mode: 'live',
  roomCode: 'DEMO',
  phase: 'lobby',
  turn: 0,
  voiceFloor: null,
  participants: [{ id: 'demo', nickname: '눈사람', character: 'snowman', isHost: false, isExample: true, connected: true }],
  queue: [],
  stage: null,
  santa: null,
  result: null,
} satisfies PublicState

export const mockSelf = {
  participantId: 'demo',
  sessionToken: '',
  cardSubmitted: false,
  empathyGivenTo: [],
  encoreRequested: false,
  stopRequested: false,
} satisfies SelfState
