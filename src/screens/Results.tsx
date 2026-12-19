import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRoom } from '../room/RoomProvider'
import { CastLineup } from './CastLineup'
import { GiftBox } from './GiftBox'
import { SantaCaption } from './Santa'

export function Results() {
  const { room } = useRoom()
  const result = room?.result
  return <Award key={result ? room?.turn : 'waiting'} />
}

function Award() {
  const { room, self, rewardCards } = useRoom()
  const result = room?.result
  const [step, setStep] = useState<'award' | 'cards' | 'ended'>('award')
  const winner = result?.winners.some(({ id }) => id === self?.participantId)
  if (!result) return <section className="show-ticket"><h1>결과</h1><p>회차가 끝나면 결과가 표시돼요.</p></section>

  if (step === 'ended') return <section className="show-ticket">
    <p className="ticket-label">07 / MERRY CHRISTMAS</p>
    <h1>오늘도 혼자서 잘 놀았소!</h1>
    <p>내일 친구에게 들려주고 싶은 장면은 무엇인가요?</p>
    <CastLineup />
    <Link className="primary-action" to="/">처음으로</Link>
  </section>
  if (winner && step === 'cards') return <section className="show-ticket">
    <p className="ticket-label">06 / FOR YOUR EYES ONLY</p>
    <h1>나만 보는 크리스마스 카드</h1>
    <p>카드 내용은 회차가 끝나면 사라져요.</p>
    {rewardCards.length > 0 ? <ul className="reward-cards">{rewardCards.map(({ id, text }) => <li key={id}>{text}</li>)}</ul>
      : <p role="status">선물 카드를 기다리고 있어요.</p>}
    <button type="button" className="primary-action" onClick={() => setStep('ended')}>다 읽었어요</button>
  </section>
  return <section className="show-ticket">
    <p className="ticket-label">05 / CHRISTMAS AWARD</p>
    <h1>{result.winners.length ? '오늘의 공감왕, ' + result.winners.map(({ nickname }) => nickname).join(', ') + '!' : '오늘은 모두가 주인공이에요'}</h1>
    <SantaCaption />
    {winner ? <>
      <p>익명 카드가 도착했어요.</p>
      <GiftBox open={() => setStep('cards')} />
    </> : <button type="button" className="primary-action" onClick={() => setStep('ended')}>마무리 보기</button>}
  </section>
}
