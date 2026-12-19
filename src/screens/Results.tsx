import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRoom } from '../room/RoomProvider'
import { GiftBox } from './GiftBox'
import { SantaCaption } from './Santa'
import { RewardEnvelopes } from './RewardEnvelopes'
import { GameDialog } from './GameDialog'
import { ShowScene } from './ShowScene'

export function Results() {
  const { room } = useRoom()
  return <Award key={room?.result ? room.turn : 'waiting'} />
}

function Award() {
  const { room, self, rewardCards } = useRoom()
  const result = room?.result
  const [step, setStep] = useState<'award' | 'cards' | 'ended'>('award')
  const [read, setRead] = useState(false)
  const winner = result?.winners.some(({ id }) => id === self?.participantId)

  if (!result) return <GameDialog title="결과"><p>회차가 끝나면 결과가 표시돼요.</p><Link to="/">첫 화면으로</Link></GameDialog>
  if (step === 'ended' || room?.phase === 'ended') return <ShowScene className="show-ending" santa party card
    copy={<>
      <h1>올해도 솔로였지만,<br />꽤 재밌었소!</h1>
      <p>메리 크리스마스!<br />내년에도 볼 수 있겠죠?</p>
      <p className="show-sign">— 솔로 선배 산타 드림</p>
    </>}
    actions={<Link className="primary-action gold-action" to="/">처음으로</Link>} />
  if (winner && step === 'cards') return <GameDialog title="나만 보는 크리스마스 카드" className="gift-dialog">
    <p>봉투를 하나씩 열어 편지를 확인해 보세요.</p>
    <RewardEnvelopes cards={rewardCards} onAllOpened={() => setRead(true)} />
    <button type="button" className="primary-action" disabled={!read} onClick={() => setStep('ended')}>
      {read ? '다 읽었어요' : '편지를 모두 열어 주세요'}
    </button>
    <Link to="/" className="secondary-action">처음으로</Link>
  </GameDialog>

  return <GameDialog title={result.winners.length ? '오늘의 공감왕, ' + result.winners.map(({ nickname }) => nickname).join(', ') + '!' : '오늘은 모두가 주인공이에요'}>
    <SantaCaption />
    {winner ? <GiftBox open={() => setStep('cards')} />
      : <button type="button" className="primary-action" onClick={() => setStep('ended')}>마무리 보기</button>}
  </GameDialog>
}
