import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import emojis from '../content/emojis.json'
import { castImage, type Cast } from '../content/cast'
import { LIMITS } from '../contract'

// 혼자 체험 전용 방청석. 서버에 아무것도 보내지 않고, 정해 둔 가짜 관객 채팅과 리액션을 화면에서만 보여준다.

type Viewer = { nickname: string; cast: Cast }
type Message = { id: number; nickname: string; cast?: Cast; text: string; mine?: boolean }
export type AudienceCue = 'opening' | 'line-0' | 'line-1' | 'line-2' | 'empathy' | 'empathy-sent'

const viewers: Viewer[] = [
  { nickname: '야옹솔로', cast: 'cat' },
  { nickname: '혼자토끼', cast: 'rabbit' },
  { nickname: '곰돌이26년차', cast: 'bear' },
  { nickname: '코빨간솔로', cast: 'reindeer' },
]
const [cat, rabbit, bear, reindeer] = viewers

// 대본 흐름에 맞춰 관객이 남기는 채팅 (지연 ms)
const chatScript: Record<AudienceCue, [Viewer, string, number][]> = {
  opening: [
    [bear, '다들 혼자 오셨죠? 🙋', 600],
    [cat, '저도요 ㅋㅋ 반가워요', 1900],
  ],
  'line-0': [
    [rabbit, '첫 타자 펭귄님 화이팅!', 900],
  ],
  'line-1': [
    [cat, '넷플릭스랑 약속 ㅋㅋㅋㅋ', 1400],
    [reindeer, '아 이거 완전 내 얘기', 3200],
    [bear, '썸남이 불쌍하다…', 5200],
  ],
  'line-2': [
    [rabbit, '산타 팩폭 무엇 😂', 1200],
    [cat, '그러니까 솔로죠~ 🎄', 2800],
  ],
  empathy: [
    [reindeer, '공감 백 번 누르고 싶다', 700],
  ],
  'empathy-sent': [
    [bear, '♥♥♥', 500],
    [rabbit, '우리 다 동지예요', 1600],
  ],
}

const replies = ['ㅋㅋㅋ 인정', '오 저도요!', '완전 공감 👏', '메리 솔로마스 🎄', '그 마음 알아요…']
const reactionCues: AudienceCue[] = ['line-0', 'line-1', 'line-2', 'empathy', 'empathy-sent']
const labels: Record<string, string> = { clap: '박수', laugh: '웃음', heart: '하트', tree: '트리', fire: '불꽃' }

export function SoloChat({ cue }: { cue: AudienceCue }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const serial = useRef(0)
  const timers = useRef<number[]>([])
  const list = useRef<HTMLUListElement>(null)

  const push = (message: Omit<Message, 'id'>) => setMessages((previous) => [...previous.slice(-49), { ...message, id: ++serial.current }])

  useEffect(() => {
    const ids = chatScript[cue].map(([viewer, line, delay]) => window.setTimeout(() => push({ ...viewer, text: line }), delay))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [cue])

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  function submit(event: FormEvent) {
    event.preventDefault()
    const value = text.trim()
    if (!value) return
    push({ nickname: '나', text: value, mine: true })
    setText('')
    const viewer = viewers[serial.current % viewers.length]
    timers.current.push(window.setTimeout(() => push({ ...viewer, text: replies[serial.current % replies.length] }), 1300))
  }

  return <aside className="show-chat solo-chat" aria-label="채팅">
    <header><h2>방청석</h2><span>{viewers.length + 1} / {LIMITS.maxParticipants}</span></header>
    <ul role="log" ref={list}>{messages.map((message) => <li key={message.id} data-mine={message.mine || undefined}>
      <img src={message.cast ? castImage(message.cast) : '/honnaso/cast/santa.png'} alt="" />
      <div><strong>{message.nickname}</strong><p>{message.text}</p></div>
    </li>)}</ul>
    <form onSubmit={submit}>
      <label className="sr-only" htmlFor="solo-chat-text">메시지</label>
      <input id="solo-chat-text" placeholder="한마디 남기기" value={text} onChange={(event) => setText(event.target.value)} maxLength={LIMITS.chatMaxLength} />
      <button disabled={!text.trim()}>보내기</button>
    </form>
  </aside>
}

type Floating = { key: number; emoji: string; x: number; y: number }

export function SoloReactions({ cue, onReaction }: { cue: AudienceCue; onReaction?: () => void }) {
  const [items, setItems] = useState<Floating[]>([])
  const [cooldown, setCooldown] = useState(false)
  const serial = useRef(0)
  const cooldownTimer = useRef<number | undefined>(undefined)
  const active = reactionCues.includes(cue)

  const float = (emoji: string) => {
    const key = ++serial.current
    // 펭귄 머리 쪽에서 떠오른다. 펭귄을 찾지 못하면 화면 가운데에서.
    const penguin = document.querySelector('.hn-stage figure:nth-child(2) .cast-actor')?.getBoundingClientRect()
    const x = (penguin ? penguin.left + penguin.width / 2 : window.innerWidth / 2) + Math.round(Math.random() * 80 - 40)
    const y = penguin ? penguin.top + penguin.height * .3 : window.innerHeight / 2
    setItems((previous) => [...previous.slice(-19), { key, emoji, x, y }])
  }

  // 다른 관객이 보내는 리액션
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => float(emojis[Math.floor(Math.random() * emojis.length)].emoji), 1700)
    return () => window.clearInterval(id)
  }, [active])

  useEffect(() => () => window.clearTimeout(cooldownTimer.current), [])

  function react(emoji: string) {
    if (cooldown) return
    float(emoji)
    onReaction?.()
    setCooldown(true)
    cooldownTimer.current = window.setTimeout(() => setCooldown(false), 600)
  }

  return <>
    {active && <div className="actions solo-emoji" role="group" aria-label="리액션">
      {emojis.map(({ id, emoji }) => <button key={id} type="button" aria-label={labels[id]} disabled={cooldown} onClick={() => react(emoji)}>{emoji}</button>)}
    </div>}
    <div className="solo-reaction-float" aria-hidden="true">
      {items.map(({ key, emoji, x, y }) => <span key={key} style={{ left: x, top: y } as CSSProperties}
        onAnimationEnd={() => setItems((previous) => previous.filter((item) => item.key !== key))}>{emoji}</span>)}
    </div>
  </>
}
