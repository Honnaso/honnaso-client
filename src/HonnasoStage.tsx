import { useCallback, useState, type ReactNode } from 'react'
import type { Cast } from './content/cast'
import { CastActor } from './screens/CastActor'
import './HonnasoStage.css'

type StageProps = {
  cast: Cast
  nickname: string
  clock?: string
  status: string
  active: 'santa' | 'speaker' | 'none'
  cheer?: boolean
  /** 산타 머리 위 말풍선으로 보여줄 멘트 */
  santaLine?: string | null
  /** 산타가 먼저 등장할 때 발표자를 숨긴다 */
  hideSpeaker?: boolean
}

export function HonnasoStage({ cast, nickname, clock, status, active, cheer, santaLine, hideSpeaker }: StageProps) {
  return <div className="hn-stage">
    <Actor character="santa" caption="산타 MC" talking={active === 'santa'}>
      {santaLine && <p className="hn-bubble" key={santaLine} aria-live="polite"><strong className="sr-only">산타 </strong>{santaLine}</p>}
    </Actor>
    {!hideSpeaker && <Actor key={cast} character={cast} caption={nickname} talking={active === 'speaker'} cheering={cheer} />}
    <span className="hn-tag">{status}</span>
    {clock && <span className="hn-clock" role="timer" aria-label={clock + " 남음"}>{clock}</span>}
  </div>
}

function Actor({ character, caption, talking, cheering, children }: {
  character: Cast | 'santa'
  caption: string
  talking: boolean
  cheering?: boolean
  children?: ReactNode
}) {
  // 이미지가 뜨기 전에 네임택만 먼저 보이지 않도록 한다
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  return <figure data-ready={ready || undefined}>
    {children}
    <CastActor character={character} talking={talking} cheering={cheering} onReady={onReady} />
    <figcaption title={caption}>{caption}</figcaption>
  </figure>
}

export function stageClock(seconds: number) {
  return Math.floor(seconds / 60).toString().padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}
