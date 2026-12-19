import type { PublicParticipant } from '../contract'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { mockRoom, mockSelf } from '../mock/state'
import { RoundStart } from './RoundStart'
import { Empathy } from './Empathy'

const player = (id: string): PublicParticipant => ({ ...mockRoom.participants[0], id, nickname: id, isExample: false })
const first = player('first')
const second = player('second')
const state = {
  connected: true,
  self: { ...mockSelf, canStartRound: undefined as boolean | undefined, participantId: first.id, empathyGivenTo: [] as string[] },
  room: { ...mockRoom, phase: 'lobby', participants: [first], stage: { speakerId: first.id } },
}
vi.mock('../room/RoomProvider', async (original) => ({ ...await original<typeof import('../room/RoomProvider')>(), useRoom: () => state }))

test('two connected human players unlock start only for the earliest connected player', () => {
  const render = () => renderToStaticMarkup(<RoundStart />)
  state.room.participants = [{ ...player('admin'), isHost: true }, { ...player('bot'), isExample: true }, first, { ...second, connected: false }]
  expect(render()).toContain('참가자 1명')
  expect(render()).toContain('방장 first (나)')
  expect(render()).toMatch(/disabled="">회차 시작하기/)
  state.room.participants = [first, second]
  expect(render()).toContain('회차 시작하기')
  expect(render()).not.toContain('disabled')
  expect(render()).toContain('나부터 입장 순서대로')
  state.self.canStartRound = false
  expect(render()).toMatch(/disabled="">회차 시작하기/)
  expect(render()).toContain('서버에서 시작 권한을 받지 못했어요')
  state.self.canStartRound = true
  expect(render()).not.toContain('disabled')
  state.self.canStartRound = undefined
  state.self.participantId = second.id
  expect(render()).not.toContain('회차 시작하기')
  expect(render()).toContain('나는 2번째로 발표해요.')
  state.room.participants = [{ ...first, connected: false }, second, player('third')]
  expect(render()).toContain('회차 시작하기')
  state.room.phase = 'calling'
  expect(render()).toBe('')
})

test('only the audience can give empathy during the speech and grace period', () => {
  const render = () => renderToStaticMarkup(<Empathy />)
  state.room.phase = 'speaking'
  state.self.participantId = first.id
  expect(render()).toBe('')
  state.self.participantId = second.id
  expect(render()).toContain('♥ 공감해요')
  state.room.phase = 'empathy'
  expect(render()).toContain('♥ 공감해요')
  state.self.empathyGivenTo = [first.id]
  expect(render()).toMatch(/disabled="">♥ 공감했어요/)
  state.room.phase = 'calling'
  expect(render()).toBe('')
})
