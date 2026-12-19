import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { screens } from './mock/state'
import { mockMode } from './config'
import { RoomProvider } from './room/RoomProvider'
import { Admin } from './screens/Admin'
import { Home } from './screens/Home'
import { Lobby } from './screens/Lobby'
import { Results } from './screens/Results'
import { Santa } from './screens/Santa'
import { Solo } from './screens/Solo'
import { Stage } from './screens/Stage'
import './styles.css'

export function App() {
  return <RoomProvider>
    <main className="show-root">
      <header className="show-header">
        <Link to="/" className="show-brand"><strong>혼나소</strong><span>혼자인 나를 소개하소</span></Link>
        <span className="show-season">CHRISTMAS / 2026 <b aria-hidden="true">✦</b></span>
      </header>
      <Santa />
      <div className="show-body">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/stage" element={<Stage />} />
        <Route path="/results" element={<Results />} />
        <Route path="/solo" element={<Solo />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<section><h1>페이지를 찾을 수 없어요</h1><Link to="/">첫 화면으로</Link></section>} />
      </Routes>
      </div>
      {mockMode && <nav className="show-nav" aria-label="화면 목록">
        {screens.map(({ path, label }) => <NavLink key={path} to={path} end>{label}</NavLink>)}
      </nav>}
    </main>
  </RoomProvider>
}
