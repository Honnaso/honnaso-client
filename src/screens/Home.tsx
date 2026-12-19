import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { roomError, useRoom } from '../room/RoomProvider'
import { CastLineup } from './CastLineup'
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

  return <section className="home-grid">
    <div>
      <div className="home-stage hn-stage">
        <img className="hn-logo" src="/honnaso/honnaso-logo-2x.png" alt="" />
        <CastLineup />
      </div>
      <ul className="home-features">
        <li>✦　방 코드로 함께</li><li>목소리는 변조해서</li><li>공감왕에게 선물을</li>
      </ul>
      <p>시작할 때 모인 최대 5명을 무작위로 호명해요. 다른 사람 차례엔 채팅과 공감으로!</p>
    </div>
    <div className="home-ticket">
    <p className="ticket-label">CHRISTMAS SPECIAL ✦</p>
    <h1><span className="sr-only">혼나소 </span>오늘은 내가<br />주인공이소!</h1>
    <p>당당한 솔로 선배 산타가 진행하는<br />5인 크리스마스 토크쇼</p>
    <Link className="primary-action" to="/solo">혼자 체험하기</Link>
    <form onSubmit={enter}>
      <label className="sr-only" htmlFor="room-code">방 코드</label>
      <div className="entry-fields">
      <input id="room-code" placeholder="방 코드 입력" value={code} onChange={(event) => setCode(event.target.value)} required aria-describedby="room-code-help" />
      <button className="accent-button" disabled={joining || !connected}>입장</button>
      </div>
      <p id="room-code-help">코드 없이도 혼자 체험할 수 있어요.</p>
      {!connected && <p role="status">서버에 연결하고 있어요.</p>}
      {mockMode && <p>개발용 예시 방입니다.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
    <button type="button" onClick={enableSound} disabled={sound}>{sound ? '소리 켜짐' : '소리 켜기'}</button>
    <details className="entry-rules"><summary>입장 안내</summary>
    <ul>
      <li>실명, 학교, 회사, 연락처는 빼 주세요.</li>
      <li>목소리가 변조되어도 이야기 속 단서로 본인이나 다른 사람이 드러날 수 있어요.</li>
      <li>산타는 AI가 말하는 목소리예요.</li>
      <li>카드는 오늘 공감을 가장 많이 받은 분께 전달돼요.</li>
    </ul></details>
    </div>
  </section>
}
