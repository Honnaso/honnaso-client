import type { CSSProperties, ReactNode } from 'react'
import characters from '../content/characters.json'
import { castFor } from '../content/cast'
import { CastActor } from './CastActor'

/** 첫 화면과 엔딩이 같이 쓰는 전체 화면 무대: 로고, 문구, 캐릭터 단체, 하단 버튼 */
export function ShowScene({ copy, actions, santa = false, party = false, card = false, className = '' }: {
  copy: ReactNode
  actions: ReactNode
  santa?: boolean
  party?: boolean
  /** 문구를 우표형 크리스마스 카드에 담아 전달한다 (엔딩) */
  card?: boolean
  className?: string
}) {
  const cast = characters.map(({ id }) => castFor(id))
  const lineup: (ReturnType<typeof castFor> | 'santa')[] = santa ? [cast[0], cast[1], 'santa', cast[2], cast[3], cast[4]] : cast
  return <section className={'show-scene ' + className} data-party={party || undefined}>
    {party && <div className="show-snow" aria-hidden="true" />}
    <img className="show-logo" src="/honnaso/honnaso-logo-2x.png" alt="" />
    {card ? <div className="farewell-card">{copy}</div> : <div className="show-copy">{copy}</div>}
    <div className="show-lineup" aria-hidden="true" style={{ '--cast-count': lineup.length } as CSSProperties}>
      {lineup.map((id) => <CastActor key={id} character={id} idle />)}
    </div>
    <div className="show-actions">{actions}</div>
  </section>
}
