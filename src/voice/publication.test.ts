import { expect, test } from 'vitest'
import type { PublicState, VoiceToken } from '../contract'
import { mockRoom } from '../mock/state'
import { mayPublish } from './publication'

const token: VoiceToken = { turn: 7, canPublish: true, url: 'wss://test.invalid', token: 'fixture' }
const room: PublicState = {
  ...mockRoom, phase: 'speaking', turn: 7, voiceFloor: 'speaker',
  stage: { speakerId: 'my-id', topic: null, topicRedrawn: false, startBy: null, startedAt: 1, endsAt: 100, encoreCount: 0, encoreDeclined: false, empathyClosesAt: null, exampleScript: null },
}

test('permits only the current speaker with a current publish token', () => {
  expect(mayPublish(room, 'my-id', token, 7)).toBe(true)
  expect(mayPublish(room, 'audience', token, 7)).toBe(false)
  expect(mayPublish(room, 'my-id', { ...token, canPublish: false }, 7)).toBe(false)
  expect(mayPublish(room, 'my-id', { ...token, turn: 6 }, 7)).toBe(false)
  expect(mayPublish(room, 'my-id', token, 6)).toBe(false)
  expect(mayPublish(room, 'my-id', null, 7)).toBe(false)
})

test('revokes permission when speaking ends or the floor changes', () => {
  expect(mayPublish({ ...room, phase: 'calling' }, 'my-id', token, 7)).toBe(false)
  expect(mayPublish({ ...room, phase: 'empathy' }, 'my-id', token, 7)).toBe(false)
  expect(mayPublish({ ...room, voiceFloor: null }, 'my-id', token, 7)).toBe(false)
  expect(mayPublish({ ...room, voiceFloor: 'santa' }, 'my-id', token, 7)).toBe(false)
})
