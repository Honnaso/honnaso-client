import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import characters from '../content/characters.json'
import { useRoom } from '../room/RoomProvider'
import { speakKorean } from '../voice/speech'
import { CardEditor } from './CardEditor'

type DemoPhase = 'lobby' | 'speaking' | 'empathy' | 'card' | 'finale' | 'ended'

const example = '혼자 보내는 크리스마스엔 좋아하는 과자를 골라 영화 한 편을 봐요. 상영 시간도 간식 메뉴도 제 마음대로 정할 수 있어서 좋아요.'
const gift = '올해 혼자서 만들어 본 작은 즐거움이 내년에도 이어지기를 바라요. 메리 크리스마스!'

export function Solo() {
  const { sound, enableSound } = useRoom()
  const [phase, setPhase] = useState<DemoPhase>('lobby')
  const [empathy, setEmpathy] = useState(false)
  const [sentCard, setSentCard] = useState(false)
  const [opened, setOpened] = useState(false)
  const character = characters.find(({ id }) => id === 'snowman')

  useEffect(() => {
    if (phase === 'speaking' && sound) return speakKorean(example, 1.2)
  }, [phase, sound])

  function restart() {
    setEmpathy(false)
    setSentCard(false)
    setOpened(false)
    setPhase('lobby')
  }

  return <section>
    <h1>혼자 체험</h1>
    {phase === 'lobby' && <>
      <p>마이크 없이도 예시 발표를 보며 공감과 카드를 체험할 수 있어요.</p>
      <div className="actions">
        <button type="button" disabled={sound} onClick={enableSound}>{sound ? '소리 켜짐' : '소리 켜기'}</button>
        <button type="button" onClick={() => setPhase('speaking')}>예시 발표 보기</button>
      </div>
    </>}
    {(phase === 'speaking' || phase === 'empathy') && <>
      <h2>{character?.emoji} {character?.name} (예시 발표)</h2>
      <blockquote>{example}</blockquote>
      {phase === 'speaking'
        ? <button type="button" onClick={() => setPhase('empathy')}>다 들었어요</button>
        : <div className="actions">
            <button type="button" disabled={empathy} onClick={() => setEmpathy(true)}>{empathy ? '공감했어요' : '공감하기'}</button>
            <button type="button" onClick={() => setPhase('card')}>카드로 이동</button>
          </div>}
    </>}
    {phase === 'card' && <CardEditor
      submit={() => { setSentCard(true); setPhase('finale') }}
      skip={() => setPhase('finale')}
    />}
    {phase === 'finale' && <>
      <h2>선물 박스 (예시)</h2>
      <p>{sentCard ? '카드 작성 체험을 마쳤어요.' : '카드 작성을 건너뛰었어요.'}</p>
      {opened ? <>
        <blockquote>{gift}</blockquote>
        <button type="button" onClick={() => setPhase('ended')}>체험 마치기</button>
      </> : <button type="button" onClick={() => setOpened(true)}>선물 박스 열기</button>}
    </>}
    {phase === 'ended' && <>
      <p>혼자 체험을 마쳤어요. 함께해 주셔서 감사합니다!</p>
      <div className="actions"><button type="button" onClick={restart}>다시 체험하기</button><Link to="/">첫 화면으로</Link></div>
    </>}
  </section>
}
