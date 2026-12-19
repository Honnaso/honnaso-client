import { expect, test } from 'vitest'
import { pickSantaVoice, speechChunks } from './speech'

const voice = (name: string, lang = 'ko-KR') => ({ name, lang }) as SpeechSynthesisVoice

test('산타는 Rocko 음성을 먼저 고른다', () => {
  const picked = pickSantaVoice([voice('Yuna'), voice('Reed (한국어(한국))'), voice('Rocko (한국어(한국))')])
  expect(picked?.name).toContain('Rocko')
})

test('한국어 남자 음성이 없으면 고르지 않는다', () => {
  expect(pickSantaVoice([voice('Yuna'), voice('Rocko', 'en-US')])).toBeNull()
})

test('문장 단위로 나누고 물결표·말줄임표·이모지를 읽지 않게 정리한다', () => {
  expect(speechChunks('아… 기회를 직접 걷어차셨군요.\n그러니까 솔로죠~ ♥')).toEqual(['아, 기회를 직접 걷어차셨군요.', '그러니까 솔로죠'])
})
