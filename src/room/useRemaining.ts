import { useEffect, useState } from 'react'

export function useRemaining(deadline: number | null, serverTime: number, receivedAt: number) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (deadline === null) return
    const update = () => setNow(Date.now())
    const timer = window.setInterval(update, 250)
    update()
    return () => window.clearInterval(timer)
  }, [deadline])
  return deadline === null ? 0 : Math.max(0, Math.ceil((deadline - serverTime - Math.max(0, now - receivedAt)) / 1000))
}
