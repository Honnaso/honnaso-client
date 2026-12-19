import type { Cast } from '../content/cast'

export function CastActor({ character, talking = false, cheering = false, idle = false }: {
  character: Cast | 'santa'
  talking?: boolean
  cheering?: boolean
  idle?: boolean
}) {
  return <span className="cast-actor" data-cast={character} data-motion={talking ? 'talk' : cheering ? 'cheer' : idle ? 'breathe' : 'idle'} aria-hidden="true">
    <img src={'/honnaso/cast/' + character + '.png'} alt="" />
    <span className="cast-mouth" />
  </span>
}
