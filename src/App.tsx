import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { RoomProvider } from './room/RoomProvider'
import { Admin } from './screens/Admin'
import { GameBackdrop } from './screens/GameBackdrop'
import { GameDialog } from './screens/GameDialog'
import { Home } from './screens/Home'
import { Lobby } from './screens/Lobby'
import { Results } from './screens/Results'
import { Santa } from './screens/Santa'
import { Solo } from './screens/Solo'
import { Stage } from './screens/Stage'
import { LiveVoice } from './voice/LiveVoice'
import { GameMusic, MusicSwitch } from './voice/GameMusic'
import './styles.css'
import './game.css'
import './design.css'
import './controls.css'
import './clay-envelope.css'

export function App() {
  const { pathname } = useLocation()
  return <RoomProvider><GameMusic><LiveVoice>
    <main className="game-shell">
      <GameBackdrop />
      <header className="game-toolbar">
        {pathname === '/' ? <span /> : <Link to="/" className="game-brand" aria-label="혼나소 첫 화면"><img src="/honnaso/honnaso-logo-2x.png" alt="혼나소" /></Link>}
        <div className="actions"><MusicSwitch /></div>
      </header>
      <Santa />
      <div className="route-fade" key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lobby" element={<Lobby />} />
          <Route path="/stage" element={<Stage />} />
          <Route path="/results" element={<Results />} />
          <Route path="/solo" element={<Solo />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<GameDialog title="페이지를 찾을 수 없어요"><Link className="primary-action" to="/">첫 화면으로</Link></GameDialog>} />
        </Routes>
      </div>
    </main>
  </LiveVoice></GameMusic></RoomProvider>
}
