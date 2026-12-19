import * as React from 'react'
import './HonnasoStage.css'

export type Cast = 'penguin' | 'cat' | 'rabbit' | 'bear' | 'reindeer'
export type StageProps = {
  cast: Cast
  nickname: string
  clock: string
  status: string
  active: 'santa' | 'speaker' | 'none'
  cheer?: boolean
}
export function HonnasoStage({cast,nickname,clock,status,active,cheer}: StageProps): React.ReactElement {
  return <div className="hn-stage">
    <figure data-motion={active==='santa'?'talk':'idle'}>
      <img src="/honnaso/cast/santa.png" alt="" /><figcaption>산타 MC</figcaption>
    </figure>
    <figure key={cast} data-motion={active==='speaker'?'talk':cheer?'cheer':'idle'}>
      <img src={'/honnaso/cast/'+cast+'.png'} alt="" /><figcaption title={nickname}>{nickname}</figcaption>
    </figure>
    <span className="hn-tag">{status}</span><span className="hn-clock">{clock}</span>
  </div>
}
