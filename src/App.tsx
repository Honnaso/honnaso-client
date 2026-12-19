import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { screens } from './mock/state'
import { RoomProvider } from './room/RoomProvider'
import { Admin } from './screens/Admin'
import { Home } from './screens/Home'
import { Lobby } from './screens/Lobby'
import { Stage } from './screens/Stage'
import { Santa } from './screens/Santa'
import { Results } from './screens/Results'
import './styles.css'

export function App() {
  return (
    <RoomProvider><main>
      <nav aria-label="화면 목록">
        {screens.map(({ path, label }) => (
          <NavLink key={path} to={path} end>{label}</NavLink>
        ))}
      </nav>
      <Santa />
      <Routes>
        <Route path="/results" element={<Results />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/stage" element={<Stage />} />
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        {screens.filter(({ path }) => path !== '/' && path !== '/admin' && path !== '/stage' && path !== '/lobby' && path !== '/results').map(({ path, title, detail }) => (
          <Route key={path} path={path} element={
            <section aria-labelledby="screen-title">
              <p className="status">개발용 예시 화면</p>
              <h1 id="screen-title">{title}</h1>
              <p>{detail}</p>
            </section>
          } />
        ))}
        <Route path="*" element={<section><h1>페이지를 찾을 수 없어요</h1><Link to="/">첫 화면으로</Link></section>} />
      </Routes>
    </main></RoomProvider>
  )
}
