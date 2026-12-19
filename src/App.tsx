import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { screens } from './mock/state'
import { VoicePreview } from './voice/VoicePreview'
import './styles.css'

export function App() {
  return (
    <main>
      <nav aria-label="화면 목록">
        {screens.map(({ path, label }) => (
          <NavLink key={path} to={path} end>{label}</NavLink>
        ))}
        <NavLink to="/voice-preview">음성 실험</NavLink>
      </nav>
      <Routes>
        {screens.map(({ path, title, detail }) => (
          <Route key={path} path={path} element={
            <section aria-labelledby="screen-title">
              <p className="status">개발용 예시 화면</p>
              <h1 id="screen-title">{title}</h1>
              <p>{detail}</p>
              {path === '/' && (
                <div className="actions">
                  <Link to="/solo">혼자 체험하기</Link>
                  <Link to="/lobby">혼나소 입장</Link>
                </div>
              )}
            </section>
          } />
        ))}
        <Route path="/voice-preview" element={<VoicePreview />} />
        <Route path="*" element={<section><h1>페이지를 찾을 수 없어요</h1><Link to="/">첫 화면으로</Link></section>} />
      </Routes>
    </main>
  )
}
