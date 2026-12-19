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
}

export function HonnasoStage({ cast, nickname, clock, status, active, cheer }: StageProps) {
  return <div className="hn-stage">
    <figure>
      <CastActor character="santa" talking={active === 'santa'} /><figcaption>산타 MC</figcaption>
    </figure>
    <figure key={cast}>
      <CastActor character={cast} talking={active === 'speaker'} cheering={cheer} /><figcaption title={nickname}>{nickname}</figcaption>
    </figure>
    <span className="hn-tag">{status}</span>
    {clock && <span className="hn-clock" role="timer" aria-label="남은 시간">{clock}</span>}
  </div>
}

export function stageClock(seconds: number) {
  return Math.floor(seconds / 60).toString().padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}
