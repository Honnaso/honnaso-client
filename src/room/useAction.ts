import { useRef, useState } from 'react'
import type { Ack } from '../contract'
import { roomError } from './RoomProvider'

export function useAction(describeError = roomError) {
  const active = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function run<T>(send: () => Promise<Ack<T>>) {
    if (active.current) return false
    active.current = true
    setBusy(true)
    setError('')
    try {
      const ack = await send()
      if (!ack.ok) setError(describeError(ack.error))
      return ack.ok
    } catch {
      setError('서버 요청에 응답이 없어요. 연결을 확인해 주세요.')
      return false
    } finally {
      active.current = false
      setBusy(false)
    }
  }
  return { run, busy, error }
}
