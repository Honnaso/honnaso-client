import characters from '../content/characters.json'
import { castImage } from '../content/cast'
import type { PublicParticipant } from '../contract'

export function CastLineup({ participants, ownId }: { participants?: PublicParticipant[]; ownId?: string }) {
  return <ul className="cast-lineup" aria-label="캐릭터">
    {participants
      ? participants.map((person) => <li key={person.id}>
          <img src={castImage(person.character)} alt="" />
          <span>{person.nickname}{person.id === ownId && ' (나)'}</span>
        </li>)
      : characters.map(({ id, name }) => <li key={id}><img src={castImage(id)} alt={name} /></li>)}
  </ul>
}
