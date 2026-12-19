import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { roomError, useRoom } from '../room/RoomProvider'
import { mockMode } from '../config'
import { useGameMusic } from '../voice/GameMusic'
import { GameDialog } from './GameDialog'
import { ShowScene } from './ShowScene'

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

  function solo() {
    enableSound()
    music.start()
  }

  const dialog = entry && <GameDialog title="오늘의 토크쇼에 입장하소!" className="entry-dialog" onClose={joining ? undefined : () => setEntry(false)}>
    <p className="dialog-lead">전달받은 방 코드를 입력해 주세요.</p>
    <form onSubmit={enter}>
      <label className="sr-only" htmlFor="room-code">방 코드</label>
      <input id="room-code" className="code-input" placeholder="방 코드 입력" value={code} onChange={(event) => setCode(event.target.value)}
        autoComplete="off" required />
      <button className="primary-action" disabled={joining || !connected}>{joining ? '입장 중' : '무대 입장하기'}</button>
      {!connected && <p role="status">서버에 연결하고 있어요.</p>}
      {mockMode && <p className="dialog-note">개발용 예시 방입니다.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
    <div className="entry-alt">
      <p>방 코드가 없으신가요?</p>
      <Link className="secondary-action" to="/solo" onClick={solo}>혼자 체험하기</Link>
    </div>
    <details className="entry-rules"><summary>입장 안내</summary>
      <ul>
        <li>실명, 학교, 회사, 연락처는 빼 주세요.</li>
        <li>목소리가 변조되어도 이야기 속 단서로 본인이나 다른 사람이 드러날 수 있어요.</li>
        <li>산타는 AI가 말하는 목소리예요.</li>
        <li>카드는 오늘 공감을 가장 많이 받은 분께 전달돼요.</li>
      </ul>
    </details>
  </GameDialog>

  return <>{dialog}<ShowScene className="game-start" card
    copy={<>
      <h1><span className="sr-only">혼나소 </span>혼자인 나를 소개합니다.</h1>
      <p>AI 산타와 함께하는<br />솔로들의 익명 크리스마스 토크쇼</p>
    </>}
    actions={<>
      <button className="primary-action gold-action" type="button" onClick={start}>함께 시작하기</button>
      <Link className="primary-action ivory-action" to="/solo" onClick={solo}>혼자 체험하기</Link>
    </>} /></>
}
