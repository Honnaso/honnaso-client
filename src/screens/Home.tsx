import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { roomError, useRoom } from '../room/RoomProvider'
import { mockMode } from '../config'
import { useGameMusic } from '../voice/GameMusic'
import { GameDialog } from './GameDialog'

export function Home() {
  const [entry, setEntry] = useState(false)
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')
  const { join, connected, enableSound } = useRoom()
  const music = useGameMusic()
  const navigate = useNavigate()

  function start() {
    enableSound()
    music.start()
    setEntry(true)
  }

  async function enter(event: FormEvent) {
    event.preventDefault()
    if (!code.trim() || joining) return
    setJoining(true)
    setError('')
    try {
      const result = await join({ mode: 'live', roomCode: code.trim() })
      if (result.ok) navigate('/lobby')
      else setError(roomError(result.error))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '입장할 수 없어요.')
    } finally {
      setJoining(false)
    }
  }

  return entry ? <GameDialog title="방에 입장하기" onClose={joining ? undefined : () => setEntry(false)}>
    <form onSubmit={enter}>
      <label htmlFor="room-code">방 코드</label>
      <input id="room-code" placeholder="방 코드 입력" value={code} onChange={(event) => setCode(event.target.value)}
        autoComplete="off" required />
      <button className="primary-action" disabled={joining || !connected}>입장</button>
      {!connected && <p role="status">서버에 연결하고 있어요.</p>}
      {mockMode && <p>개발용 예시 방입니다.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
    <Link to="/solo">혼자 체험하기</Link>
    <details className="entry-rules"><summary>입장 안내</summary>
      <ul>
        <li>실명, 학교, 회사, 연락처는 빼 주세요.</li>
        <li>목소리가 변조되어도 이야기 속 단서로 본인이나 다른 사람이 드러날 수 있어요.</li>
        <li>산타는 AI가 말하는 목소리예요.</li>
        <li>카드는 오늘 공감을 가장 많이 받은 분께 전달돼요.</li>
      </ul>
    </details>
  </GameDialog> : <section className="game-start">
    <h1 className="sr-only">혼나소</h1>
    <button className="primary-action" type="button" onClick={start}>시작하기</button>
    <Link to="/solo" onClick={() => { enableSound(); music.start() }}>혼자 체험하기</Link>
  </section>
}
