import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { CardEditor } from './CardEditor'
import { RewardEnvelopes } from './RewardEnvelopes'

test('the first card requires a personal TMI without a starter or skip action', () => {
  const html = renderToStaticMarkup(<CardEditor submit={() => true} onSealed={() => {}} />)
  expect(html).toContain('나의 TMI')
  expect(html).toMatch(/<textarea[^>]*required/)
  expect(html).toMatch(/<button[^>]*disabled[^>]*>카드 전달하기/)
  expect(html).not.toMatch(/<select|건너뛰기/)
})

test('each reward starts sealed and no private text is rendered', () => {
  const cards = [{ id: 'one', text: '첫 번째 비밀' }, { id: 'two', text: '두 번째 비밀' }]
  const html = renderToStaticMarkup(<RewardEnvelopes cards={cards} />)
  expect(html).toContain('편지 1 열기')
  expect(html).toContain('편지 2 열기')
  for (const card of cards) expect(html).not.toContain(card.text)
})
