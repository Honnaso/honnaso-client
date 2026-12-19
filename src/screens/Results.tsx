import { useRoom } from '../room/RoomProvider'

export function Results() {
  const { room, self, rewardCards } = useRoom()
  const result = room?.result
  const winner = result?.winners.some(({ id }) => id === self?.participantId)
  return <section>
    <h1>결과</h1>
    {!result && <p>회차가 끝나면 결과가 표시돼요.</p>}
    {result && result.winners.length === 0 && <p>오늘은 모두가 소개한 것만으로 주인공이에요.</p>}
    {result && result.winners.length > 0 && <>
      <h2>오늘의 공감왕</h2>
      <p>{result.winners.map(({ nickname }) => nickname).join(', ')}</p>
      <h2>선물 박스</h2>
      {winner && (rewardCards.length > 0
        ? <ul>{rewardCards.map(({ id, text }) => <li key={id}>{text}</li>)}</ul>
        : <p>선물 카드를 기다리고 있어요.</p>)}
    </>}
  </section>
}
