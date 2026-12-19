import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useGameMusic } from './GameMusic'
import { startVoicePreview } from './preview'

export function VoicePreview() {
  const { setPreviewing } = useGameMusic()
  const player = useRef<HTMLAudioElement>(null)
  const session = useRef<AbortController | null>(null)
  const [phase, setPhase] = useState<'idle' | 'starting' | 'playing'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    setPreviewing(phase !== 'idle')
    return () => setPreviewing(false)
  }, [phase, setPreviewing])

  function stop() {
    session.current?.abort()
    session.current = null
    setPhase('idle')
  }

  useEffect(() => {
    function stopWhenHidden() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', stopWhenHidden)
    window.addEventListener('pagehide', stop)
    return () => {
      document.removeEventListener('visibilitychange', stopWhenHidden)
      window.removeEventListener('pagehide', stop)
      session.current?.abort()
    }
  }, [])

  async function start() {
    if (!player.current || session.current) return
    const controller = new AbortController()
    session.current = controller
    setPhase('starting')
    setError('')
    try {
      await startVoicePreview(player.current, controller.signal, () => {
        stop()
        setError('음성 변조가 중단됐어요. 미리 듣기 버튼으로 다시 시작해 주세요.')
      })
      if (session.current === controller) setPhase('playing')
    } catch (cause) {
      if (session.current !== controller) return
      stop()
      setError(cause instanceof DOMException && cause.name === 'NotAllowedError'
        ? '마이크 또는 오디오 재생이 차단됐어요. 브라우저 권한을 확인해 주세요.'
        : '변조음을 재생할 수 없어요. HTTPS 주소와 마이크 연결을 확인해 주세요.')
    }
  }

  return (
    <div className="voice-preview">

      <p>변조음은 이 기기에서만 들려요. 하울링을 줄이려면 이어폰을 사용하세요.</p>
      <button className="secondary-action" type="button" onClick={phase === 'idle' ? start : stop}>
        {phase === 'idle' ? '음성 테스트' : phase === 'starting' ? '취소' : '미리 듣기 중지'}
      </button>
      <audio ref={player} />
      {phase === 'starting' && <p role="status">마이크와 재생을 준비하고 있어요.</p>}
      {phase === 'playing' && <p role="status">변조음 재생 중</p>}
      {error && <>
        <p role="alert">{error} 이 기기에서는 마이크를 쓸 수 없어요. 예시 발표를 보며 공감과 카드를 체험해 보세요.</p>
        <Link to="/solo">혼자 체험하기</Link>
      </>}
    </div>
  )
}
