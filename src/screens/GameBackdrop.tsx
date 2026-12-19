import { useLocation } from 'react-router-dom'
import { CastActor } from './CastActor'
import characters from '../content/characters.json'
import { castFor } from '../content/cast'

export function GameBackdrop() {
  const { pathname } = useLocation()
  // 첫 화면과 혼자 체험 엔딩은 화면 컴포넌트(ShowScene)가 로고와 캐릭터를 직접 배치한다
  const lineup = pathname === '/lobby'
  return <div className="game-backdrop" aria-hidden="true">
    {lineup && <>
      <img className="game-logo" src="/honnaso/honnaso-logo-2x.png" alt="" />
      <div className="game-lineup">
        {characters.map(({ id }) => <CastActor key={id} character={castFor(id)} idle />)}
      </div>
    </>}
  </div>
}
