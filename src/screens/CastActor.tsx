import { useEffect, useRef } from 'react'
import type { Cast } from '../content/cast'

export function CastActor({ character, talking = false, cheering = false, idle = false, onReady }: {
  character: Cast | 'santa'
  talking?: boolean
  cheering?: boolean
  idle?: boolean
  onReady?: () => void
}) {
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (image.current?.complete && image.current.naturalWidth) onReady?.()
  }, [character, onReady])
  return <span className="cast-actor" data-cast={character} data-motion={talking ? 'talk' : cheering ? 'cheer' : idle ? 'breathe' : 'idle'} aria-hidden="true">
    <img ref={image} src={'/honnaso/cast/' + character + '.png'} alt="" onLoad={onReady} />
    <span className="cast-mouth" />
  </span>
}
