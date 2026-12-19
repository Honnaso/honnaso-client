import type { Cast } from './content/cast'
import './HonnasoStage.css'

type StageProps = {
  cast: Cast
  nickname: string
  clock?: string
  status: string
  active: 'santa' | 'speaker' | 'none'
  cheer?: boolean
  full?: boolean
}

export function HonnasoStage({ cast, nickname, clock, status, active, cheer, full }: StageProps) {
  return <div className={full ? 'hn-stage hn-full' : 'hn-stage'}>
    <div className="hn-inner">
    <figure data-motion={active === 'santa' ? 'talk' : 'idle'}>
      <img src="/honnaso/cast/santa.png" alt="" /><figcaption>산타 MC</figcaption>
    </figure>
    <figure key={cast} data-motion={active === 'speaker' ? 'talk' : cheer ? 'cheer' : 'idle'}>
      <img src={'/honnaso/cast/' + cast + '.png'} alt="" /><figcaption title={nickname}>{nickname}</figcaption>
    </figure>
    </div>
    <span className="hn-tag">{status}</span>
    {clock && <span className="hn-clock" role="timer" aria-label="남은 시간">{clock}</span>}
  </div>
}

export function stageClock(seconds: number) {
  return Math.floor(seconds / 60).toString().padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0')
}
