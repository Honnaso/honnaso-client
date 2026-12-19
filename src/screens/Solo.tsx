import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HonnasoStage } from '../HonnasoStage'
import { CastLineup } from './CastLineup'
import { GiftBox } from './GiftBox'
import { useRoom } from '../room/RoomProvider'
import { speakKorean } from '../voice/speech'
import { CardEditor } from './CardEditor'
import { HomeScene } from './HomeScene'

type DemoPhase = 'lobby' | 'speaking' | 'empathy' | 'card' | 'finale' | 'ended'

const example = '혼자 보내는 크리스마스엔 좋아하는 과자를 골라 영화 한 편을 봐요. 상영 시간도 간식 메뉴도 제 마음대로 정할 수 있어서 좋아요.'
const gift = '올해 혼자서 만들어 본 작은 즐거움이 내년에도 이어지기를 바라요. 메리 크리스마스!'

export function Solo() {
  const { sound, enableSound } = useRoom()
  const [phase, setPhase] = useState<DemoPhase>('lobby')
  const [empathy, setEmpathy] = useState(false)
  const [sentCard, setSentCard] = useState(false)
  const [opened, setOpened] = useState(false)
  const [exampleSpeaking, setExampleSpeaking] = useState(false)

  useEffect(() => {
    if (phase === 'speaking' && sound) return speakKorean(example, 1.2, setExampleSpeaking)
  }, [phase, sound])

  function restart() {
    setEmpathy(false)
    setSentCard(false)
    setOpened(false)
    setPhase('lobby')
  }

  const onStage = phase === 'speaking' || phase === 'empathy'
  if (phase === 'card') return <section className="card-stage">
    <HomeScene />
    <CardEditor submit={() => { setSentCard(true); setPhase('finale') }} skip={() => setPhase('finale')} />
  </section>
  if (onStage) return <section className="stage-full">
    <HonnasoStage full cast="penguin" nickname="펭귄 (예시)" status={phase === 'empathy' ? '공감 시간' : '예시 발표'}
      active={exampleSpeaking ? 'speaker' : 'none'} cheer={phase === 'empathy' && empathy} />
    <div className="stage-top">
      <div className="stage-topic"><p className="show-eyebrow">혼자 체험</p><h1>펭귄의 예시 발표</h1></div>
    </div>
    <div className="stage-controls solo-controls">
      <blockquote>{example}</blockquote>
      {phase === 'speaking'
        ? <button type="button" onClick={() => setPhase('empathy')}>다 들었어요</button>
        : <div className="actions">
            <button type="button" disabled={empathy} onClick={() => setEmpathy(true)}>{empathy ? '공감했어요' : '공감하기'}</button>
            <button type="button" onClick={() => setPhase('card')}>카드로 이동</button>
          </div>}
    </div>
  </section>
  return <section className="show-ticket">
    <p className="ticket-label">혼자 체험</p>
    <h1>{phase === 'lobby' ? '혼자 체험' : phase === 'ended' ? '오늘도 혼자서 잘 놀았소!' : opened ? '나만 보는 크리스마스 카드 (예시)' : '선물 박스 (예시)'}</h1>
    {phase === 'lobby' && <>
      <p>마이크 없이도 예시 발표를 보며 공감과 카드를 체험할 수 있어요.</p>
      <CastLineup />
      <div className="actions">
        <button type="button" disabled={sound} onClick={enableSound}>{sound ? '소리 켜짐' : '소리 켜기'}</button>
        <button type="button" className="primary-action" onClick={() => setPhase('speaking')}>예시 발표 보기</button>
      </div>
    </>}
    {phase === 'finale' && <>
      <p>{sentCard ? '카드 작성 체험을 마쳤어요.' : '카드 작성을 건너뛰었어요.'}</p>
      {opened ? <>
        <ul className="reward-cards"><li>{gift}</li></ul>
        <button type="button" className="primary-action" onClick={() => setPhase('ended')}>다 읽었어요</button>
      </> : <GiftBox open={() => setOpened(true)} />}
    </>}
    {phase === 'ended' && <>
      <CastLineup />
      <p>혼자 체험을 마쳤어요. 함께해 주셔서 감사합니다!</p>
      <div className="actions"><button type="button" onClick={restart}>다시 체험하기</button><Link to="/">첫 화면으로</Link></div>
    </>}
  </section>
}
