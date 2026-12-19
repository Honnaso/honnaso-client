import { Link, Route, Routes } from 'react-router-dom'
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

export function App() {
  return <RoomProvider><GameMusic><LiveVoice>
    <main className="game-shell">
      <GameBackdrop />
      <header className="game-toolbar">
        <Link to="/" className="game-brand">혼나소</Link>
        <div className="actions"><MusicSwitch /><Link to="/admin">운영</Link></div>
      </header>
      <Santa />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/stage" element={<Stage />} />
        <Route path="/results" element={<Results />} />
        <Route path="/solo" element={<Solo />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<GameDialog title="페이지를 찾을 수 없어요"><Link to="/">첫 화면으로</Link></GameDialog>} />
      </Routes>
    </main>
  </LiveVoice></GameMusic></RoomProvider>
}
