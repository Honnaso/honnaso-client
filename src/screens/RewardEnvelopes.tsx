import { useCallback, useEffect, useRef, useState } from 'react'

type Letter = { id: string; text: string }

/** onAllOpened: 모든 편지가 화면에 펼쳐진 뒤 한 번 알린다. 편지 수신 전에는 기다린다 */
export function RewardEnvelopes({ cards, onAllOpened }: { cards: readonly Letter[]; onAllOpened?: () => void }) {
  const [opened, setOpened] = useState<string[]>([])
  const markOpen = useCallback((id: string) => setOpened((ids) => ids.includes(id) ? ids : [...ids, id]), [])
  const all = cards.length > 0 && cards.every(({ id }) => opened.includes(id))
  useEffect(() => {
    if (all) onAllOpened?.()
  }, [all, onAllOpened])

  if (!cards.length) return <p role="status">선물 카드를 기다리고 있어요.</p>

  return <ul className="envelope-list">
    {cards.map((card, index) => <Envelope key={card.id} card={card} number={index + 1} onOpen={markOpen} />)}
  </ul>
}

function Envelope({ card, number, onOpen }: { card: Letter; number: number; onOpen: (id: string) => void }) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>('sealed')
  const letter = useRef<HTMLElement>(null)

  useEffect(() => {
    if (phase === 'open') {
      letter.current?.focus({ preventScroll: true })
      onOpen(card.id)
    }
    if (phase !== 'opening') return
    const timer = window.setTimeout(() => setPhase('open'), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 400)
    return () => window.clearTimeout(timer)
  }, [phase, onOpen, card.id])

  return <li>
    {phase === 'open' ? <article ref={letter} tabIndex={-1} className="unsealed-letter">
      <h2>편지 {number}</h2>
      <p>{card.text}</p>
    </article> : <button type="button" className="envelope-button" data-opening={phase === 'opening'}
      disabled={phase === 'opening'} onClick={() => setPhase('opening')}>
      <span className="envelope" aria-hidden="true"><i /><b /></span>
      {phase === 'opening' ? '봉투 여는 중' : '편지 ' + number + ' 열기'}
    </button>}
  </li>
}
