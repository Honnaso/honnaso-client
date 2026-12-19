import { useLocation } from 'react-router-dom'
import { CastActor } from './CastActor'
import characters from '../content/characters.json'
import { castFor } from '../content/cast'

export function GameBackdrop() {
  const { pathname } = useLocation()
  const lineup = pathname === '/' || pathname === '/lobby'
  return <div className="game-backdrop" aria-hidden="true">
    {lineup && <>
      <img className="game-logo" src="/honnaso/honnaso-logo-2x.png" alt="" />
      <div className="game-lineup">
        {characters.map(({ id }) => <CastActor key={id} character={castFor(id)} idle />)}
      </div>
    </>}
  </div>
}
