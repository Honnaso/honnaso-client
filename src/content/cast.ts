import characters from './characters.json'

export type Cast = 'penguin' | 'cat' | 'rabbit' | 'bear' | 'reindeer'

// The live server may still send the initial five IDs. Preserve the server's nickname.
const legacyCast: Record<string, Cast> = {
  snowman: 'penguin',
  rudolph: 'reindeer',
  cookie: 'cat',
  tree: 'rabbit',
  sock: 'bear',
}

export function castFor(id?: string): Cast {
  if (characters.some((character) => character.id === id)) return id as Cast
  return id && Object.hasOwn(legacyCast, id) ? legacyCast[id] : 'penguin'
}

export function castImage(id?: string) {
  return '/honnaso/cast/' + castFor(id) + '.png'
}
