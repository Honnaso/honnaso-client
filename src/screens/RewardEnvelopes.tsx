import { useEffect, useRef, useState } from 'react'

type Letter = { id: string; text: string }

export function RewardEnvelopes({ cards }: { cards: readonly Letter[] }) {
  if (!cards.length) return <p role="status">선물 카드를 기다리고 있어요.</p>

  return <ul className="envelope-list">
    {cards.map((card, index) => <Envelope key={card.id} card={card} number={index + 1} />)}
  </ul>
}

function Envelope({ card, number }: { card: Letter; number: number }) {
  const [phase, setPhase] = useState<'sealed' | 'opening' | 'open'>('sealed')
  const letter = useRef<HTMLElement>(null)

  useEffect(() => {
    if (phase === 'open') letter.current?.focus({ preventScroll: true })
    if (phase !== 'opening') return
    const timer = window.setTimeout(() => setPhase('open'), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 400)
    return () => window.clearTimeout(timer)
  }, [phase])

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
