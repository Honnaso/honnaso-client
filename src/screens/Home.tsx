import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { roomError, useRoom } from '../room/RoomProvider'
import { mockMode } from '../config'

export function Home() {
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')
  const { join, connected, sound, enableSound } = useRoom()
  const navigate = useNavigate()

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

  return <section>
    <h1>혼나소</h1>
    <p>혼자인 나를 소개하는 크리스마스 토크쇼</p>
    <Link className="primary-action" to="/solo">혼자 체험하기</Link>
    <form onSubmit={enter}>
      <label htmlFor="room-code">방 코드</label>
      <input id="room-code" value={code} onChange={(event) => setCode(event.target.value)} required aria-describedby="room-code-help" />
      <p id="room-code-help">코드가 없으면 혼자 체험해 보세요.</p>
      <button disabled={joining || !connected}>혼나소 입장</button>
      {!connected && <p role="status">서버에 연결하고 있어요.</p>}
      {mockMode && <p>개발용 예시 방입니다.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
    <button type="button" onClick={enableSound} disabled={sound}>{sound ? '소리 켜짐' : '소리 켜기'}</button>
    <h2>입장 안내</h2>
    <ul>
      <li>실명, 학교, 회사, 연락처는 빼 주세요.</li>
      <li>목소리가 변조되어도 이야기 속 단서로 본인이나 다른 사람이 드러날 수 있어요.</li>
      <li>산타는 AI가 말하는 목소리예요.</li>
      <li>카드는 오늘 공감을 가장 많이 받은 분께 전달돼요.</li>
    </ul>
  </section>
}
