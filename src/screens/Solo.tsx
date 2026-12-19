import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { HonnasoStage } from '../HonnasoStage'
import { GiftBox } from './GiftBox'
import { useRoom } from '../room/RoomProvider'
import { speakKorean } from '../voice/speech'
import { CardEditor } from './CardEditor'
import { GameDialog } from './GameDialog'
import { RewardEnvelopes } from './RewardEnvelopes'
import { ShowScene } from './ShowScene'
import { useGameMusic } from '../voice/GameMusic'
import { SoloChat, SoloReactions, type AudienceCue } from './SoloAudience'

type DemoPhase = 'opening' | 'script' | 'empathy' | 'card' | 'finale' | 'ended'
type Speaker = 'santa' | 'penguin'

// 혼자 체험은 고정 대본으로 진행한다. 산타와 펭귄은 음높이로 목소리를 구분한다.
const opening = '어서 오시오!\n혼자 왔다고요? 여기 다 혼자 왔어요.'
const script: { who: Speaker; text: string }[] = [
  { who: 'santa', text: '펭귄 씨, 올해도 혼자라고요?\n혹시 특별한 이유라도?' },
  { who: 'penguin', text: '썸남이 크리스마스에 뭐 하냐고 물어봤는데 제가 약속 있다고 했거든요. 근데 그게 넷플릭스랑 한 약속이었어요.' },
  { who: 'santa', text: '아… 기회를 직접 걷어차셨군요.\n그러니까 솔로죠~' },
]
const empathyReply = '어머, 여기 동지들이 꽤 많네요?'
const pitch: Record<Speaker, number> = { santa: 0.8, penguin: 1.35 }
const gift = { id: 'example-card', text: '올해 혼자서 만들어 본 작은 즐거움이 내년에도 이어지기를 바라요. 메리 크리스마스!' }

export function Solo() {
  const { sound, enableSound } = useRoom()
  const music = useGameMusic()
  const [phase, setPhase] = useState<DemoPhase>('opening')
  const [line, setLine] = useState(0)
  const [talking, setTalking] = useState<Speaker | null>(null)
  const [empathy, setEmpathy] = useState(false)
  const [opened, setOpened] = useState(false)
  const [read, setRead] = useState(false)
  const [jump, setJump] = useState(false)
  const [chatOpen, setChatOpen] = useState(true)
  const jumpTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(jumpTimer.current), [])

  // 대사를 화자 순서대로 하나씩 보여준다. 음성이 없거나 실패해도 시간이 지나면 다음 대사로 넘어간다.
  useEffect(() => {
    if (phase !== 'script') return
    const current = script[line]
    let done = false
    const next = () => {
      if (done) return
      done = true
      if (line < script.length - 1) setLine(line + 1)
      else setPhase('empathy')
    }
    let fallback = window.setTimeout(next, 2400 + current.text.length * 95)
    let gap: number | undefined
    let started = false
    const stop = sound ? speakKorean(current.text, pitch[current.who], (on) => {
      if (done) return
      setTalking(on ? current.who : null)
      if (on && !started) {
        started = true
        window.clearTimeout(fallback)
        fallback = window.setTimeout(next, 6000 + current.text.length * 250)
      } else if (!on && started) gap = window.setTimeout(next, 650)
    }, current.who === 'santa' ? 'santa' : 'default') : undefined
    return () => {
      done = true
      window.clearTimeout(fallback)
      window.clearTimeout(gap)
      stop?.()
      setTalking(null)
    }
  }, [phase, line, sound])

  useEffect(() => {
    if (phase !== 'empathy' || !empathy || !sound) return
    return speakKorean(empathyReply, pitch.santa, (on) => setTalking(on ? 'santa' : null), 'santa')
  }, [phase, empathy, sound])

  function begin() {
    enableSound()
    music.start()
    setLine(0)
    setPhase('script')
  }

  function nextLine() {
    if (line < script.length - 1) setLine(line + 1)
    else setPhase('empathy')
  }

  function hop() {
    window.clearTimeout(jumpTimer.current)
    setJump(true)
    jumpTimer.current = window.setTimeout(() => setJump(false), 520)
  }

  function cheer() {
    if (empathy) return
    setEmpathy(true)
    hop()
  }

  function restart() {
    setEmpathy(false)
    setOpened(false)
    setRead(false)
    setLine(0)
    setPhase('opening')
  }

  const badge = <p className="solo-badge">체험 모드</p>

  if (phase === 'opening' || phase === 'script' || phase === 'empathy') {
    const current = phase === 'script' ? script[line] : null
    const santaLine = phase === 'opening' ? opening
      : current?.who === 'santa' ? current.text
      : phase === 'empathy' && empathy ? empathyReply : null
    const subtitle = current?.who === 'penguin' ? current.text : null
    const cue: AudienceCue = phase === 'script' ? `line-${line}` as AudienceCue : phase === 'empathy' ? (empathy ? 'empathy-sent' : 'empathy') : 'opening'
    return <section className="game-live solo-live" data-phase={phase} data-chat={chatOpen || undefined}>
      <h1 className="sr-only">혼자 체험</h1>
      {badge}
      <HonnasoStage cast="penguin" nickname="펭귄 (예시)" status={phase === 'empathy' ? '공감 시간' : phase === 'script' ? '● ON AIR' : '오프닝'}
        active={talking === 'santa' ? 'santa' : talking === 'penguin' ? 'speaker' : 'none'}
        cheer={jump} santaLine={santaLine} hideSpeaker={phase === 'opening'} />
      {!chatOpen && <button className="chat-open" type="button" aria-expanded={false} aria-controls="solo-chat" onClick={() => setChatOpen(true)}>방청석</button>}
      <div className="game-chat" id="solo-chat" hidden={!chatOpen}>
        <button className="chat-close" type="button" aria-label="방청석 닫기" aria-controls="solo-chat" onClick={() => setChatOpen(false)}>×</button>
        <SoloChat cue={cue} />
      </div>
      <div className="stage-dock">
        <SoloReactions cue={cue} onReaction={hop} />
        {phase === 'opening' && <p className="dock-note">마이크 없이 참여할 수 있는 체험 모드예요.</p>}
        {phase === 'empathy' && <p className="dock-note">{empathy ? '공감이 펭귄에게 전달됐어요.' : '펭귄의 이야기에 공감했다면 하트를 눌러 주세요.'}</p>}
        <div className="dock-row">
        {subtitle && <p className="broadcast-caption" key={line}><strong>펭귄</strong>{subtitle}</p>}
        <div className="dock-actions">
          {phase === 'opening' && <button className="primary-action gold-action" type="button" onClick={begin}>첫 번째 솔로 만나기</button>}
          {phase === 'script' && <button className="primary-action ivory-action" type="button" onClick={nextLine}>다음 ▶</button>}
          {phase === 'empathy' && <>
            <button className="primary-action empathy-action" type="button" aria-pressed={empathy} disabled={empathy} onClick={cheer}>
              {empathy ? '♥ 공감했어요' : '♥ 공감해요'}
              {empathy && <span className="heart-burst" aria-hidden="true">♥</span>}
            </button>
            <button className="primary-action ivory-action" type="button" onClick={() => setPhase('card')}>크리스마스 카드 쓰기</button>
          </>}
        </div>
        </div>
      </div>
    </section>
  }
  if (phase === 'card') return <>
    {badge}
    <GameDialog title="산타에게 TMI 한 줄을 남겨보소!" className="card-dialog">
      <p className="dialog-lead">체험용 카드로 실제 다른 사람에게 전달되지 않아요.</p>
      <CardEditor submit={() => true} onSealed={() => setPhase('finale')} onSkip={() => setPhase('finale')} />
    </GameDialog>
  </>
  if (phase === 'finale') return <>
    {badge}
    <GameDialog title={opened ? '당신에게 도착한 크리스마스 카드' : '산타의 선물이 도착했소!'} className="gift-dialog">
      {opened ? <>
        <p className="dialog-lead">봉투를 눌러 편지를 열어 보세요.</p>
        <RewardEnvelopes cards={[gift]} onAllOpened={() => setRead(true)} />
        <button type="button" className="primary-action" disabled={!read} onClick={() => setPhase('ended')}>
          {read ? '다 읽었어요' : '편지를 먼저 열어 주세요'}
        </button>
      </> : <GiftBox open={() => setOpened(true)} />}
    </GameDialog>
  </>
  return <ShowScene className="show-ending" santa party card
    copy={<>
      <h1>올해도 솔로였지만,<br />꽤 재밌었소!</h1>
      <p>메리 크리스마스!<br />내년에도 볼 수 있겠죠?</p>
      <p className="show-sign">— 솔로 선배 산타 드림</p>
    </>}
    actions={<>
      <button className="primary-action gold-action" type="button" onClick={restart}>다시 놀기</button>
      <Link className="primary-action ivory-action" to="/">처음으로</Link>
    </>} />
}
