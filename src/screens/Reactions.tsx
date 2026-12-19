import { useEffect, useRef, useState } from 'react'
import emojis from '../content/emojis.json'
import type { Reaction } from '../contract'
import { useRoom } from '../room/RoomProvider'
import { useAction } from '../room/useAction'

export function Reactions({ onReaction }: { onReaction?: () => void }) {
  const { room, self, socket, connected, request } = useRoom()
  const action = useAction()
  const [items, setItems] = useState<{ key: number; emoji: string }[]>([])
  const [cooldown, setCooldown] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const serial = useRef(0)
  const turn = room?.turn

  useEffect(() => {
    setItems([])
    if (!socket || turn === undefined) return
    function show(event: Reaction) {
      const reaction = emojis.find(({ id }) => id === event.emoji)
      if (!reaction || event.turn !== turn) return
      onReaction?.()
      const key = ++serial.current
      setItems((previous) => [...previous.slice(-19), { key, emoji: reaction.emoji }])
    }
    socket.on('reaction:show', show)
    return () => { socket.off('reaction:show', show) }
  }, [socket, turn, onReaction])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function react(emoji: string) {
    if (turn === undefined || timer.current !== undefined) return
    setCooldown(true)
    timer.current = window.setTimeout(() => {
      timer.current = undefined
      setCooldown(false)
    }, 1000)
    void action.run(() => request('reaction:send', { turn, emoji }))
  }

  const canReact = room?.phase === 'speaking' && self && self.participantId !== room.stage?.speakerId
  const labels: Record<string, string> = { clap: '박수', laugh: '웃음', heart: '하트', tree: '트리', fire: '불꽃' }
  return <>
    {canReact && <div className="actions" role="group" aria-label="리액션">
      {emojis.map(({ id, emoji }) => <button key={id} type="button" aria-label={labels[id]} disabled={cooldown || action.busy || !connected}
        onClick={() => react(id)}>{emoji}</button>)}
    </div>}
    <div className="reactions" aria-hidden="true">
      {items.map(({ key, emoji }) => <span key={key} onAnimationEnd={() => setItems((previous) => previous.filter((item) => item.key !== key))}>{emoji}</span>)}
    </div>
    {action.error && <p role="alert">{action.error}</p>}
  </>
}
