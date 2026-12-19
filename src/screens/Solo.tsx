import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HonnasoStage } from '../HonnasoStage'
import { GiftBox } from './GiftBox'
import { useRoom } from '../room/RoomProvider'
import { speakKorean } from '../voice/speech'
import { CardEditor } from './CardEditor'
import { GameDialog } from './GameDialog'
import { RewardEnvelopes } from './RewardEnvelopes'
import { useGameMusic } from '../voice/GameMusic'

type DemoPhase = 'lobby' | 'speaking' | 'empathy' | 'card' | 'finale' | 'ended'

const example = '혼자 보내는 크리스마스엔 좋아하는 과자를 골라 영화 한 편을 봐요. 상영 시간도 간식 메뉴도 제 마음대로 정할 수 있어서 좋아요.'
const gift = { id: 'example-card', text: '올해 혼자서 만들어 본 작은 즐거움이 내년에도 이어지기를 바라요. 메리 크리스마스!' }

export function Solo() {
  const { sound, enableSound } = useRoom()
  const music = useGameMusic()
  const [phase, setPhase] = useState<DemoPhase>('lobby')
  const [empathy, setEmpathy] = useState(false)
  const [opened, setOpened] = useState(false)
  const [exampleSpeaking, setExampleSpeaking] = useState(false)

  useEffect(() => {
    if (phase === 'speaking' && sound) return speakKorean(example, 1.2, setExampleSpeaking)
  }, [phase, sound])

  if (phase === 'lobby') return <GameDialog title="혼자 체험">
    <p>마이크 없이 예시 발표를 듣고 공감과 카드를 체험할 수 있어요.</p>
    <button className="primary-action" type="button" onClick={() => {
      music.start()
      enableSound()
      setPhase('speaking')
    }}>예시 발표 보기</button>
    <Link to="/">첫 화면으로</Link>
  </GameDialog>
  if (phase === 'speaking' || phase === 'empathy') return <section className="game-live solo-live">
    <h1 className="sr-only">펭귄의 예시 발표</h1>
    <HonnasoStage cast="penguin" nickname="펭귄 (예시)" status={phase === 'empathy' ? '공감 시간' : '예시 발표'}
      active={exampleSpeaking ? 'speaker' : 'none'} cheer={phase === 'empathy' && empathy} />
    <div className="stage-controls">
      <p>{example}</p>
      {phase === 'speaking' ? <button type="button" onClick={() => setPhase('empathy')}>다 들었어요</button>
        : <div className="actions">
            <button type="button" disabled={empathy} onClick={() => setEmpathy(true)}>{empathy ? '공감했어요' : '공감하기'}</button>
            <button className="primary-action" type="button" onClick={() => setPhase('card')}>카드로 이동</button>
          </div>}
    </div>
  </section>
  if (phase === 'card') return <GameDialog title="나의 TMI" className="card-dialog">
    <CardEditor submit={() => true} onSealed={() => setPhase('finale')} />
  </GameDialog>
  if (phase === 'finale') return <GameDialog title={opened ? '나만 보는 크리스마스 카드 (예시)' : '선물 박스 (예시)'}>
    {opened ? <>
      <RewardEnvelopes cards={[gift]} />
      <button type="button" className="primary-action" onClick={() => setPhase('ended')}>다 읽었어요</button>
    </> : <GiftBox open={() => setOpened(true)} />}
  </GameDialog>
  return <GameDialog title="오늘도 혼자서 잘 놀았소!">
    <p>혼자 체험을 마쳤어요.</p>
    <div className="actions"><button type="button" onClick={() => {
      setEmpathy(false)
      setOpened(false)
      setPhase('lobby')
    }}>다시 체험하기</button><Link to="/">첫 화면으로</Link></div>
  </GameDialog>
}
