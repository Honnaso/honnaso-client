import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useRoom } from '../room/RoomProvider'

const MusicContext = createContext<{ start: () => void; toggle: () => void; playing: boolean; setPreviewing: (value: boolean) => void } | null>(null)

export function GameMusic({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const began = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const { room, santaSpeaking } = useRoom()
  const { pathname } = useLocation()

  function play() {
    const element = audio.current
    if (!element) return
    element.volume = volumeFor()
    void element.play().catch(() => setPlaying(false))
  }

  // 새 캐롤(평균 약 -15dB)은 기존 음원보다 3배쯤 크다. 평소엔 잘 들리게, 누가 말할 때만 낮춘다.
  function volumeFor() {
    if (previewing) return 0
    if (santaSpeaking || room?.phase === 'speaking') return 0.06
    if (pathname === '/solo') return 0.18
    return 0.3
  }

  function start() {
    if (began.current) return
    began.current = true
    play()
  }

  function toggle() {
    if (audio.current && !audio.current.paused) audio.current.pause()
    else {
      began.current = true
      play()
    }
  }

  useEffect(() => {
    if (audio.current) audio.current.volume = volumeFor()
  })

  return <MusicContext.Provider value={{ start, toggle, playing, setPreviewing }}>
    {children}
    <audio ref={audio} src="/honnaso/audio/carol-medley.m4a" preload="none" loop
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
  </MusicContext.Provider>
}

export function useGameMusic() {
  const context = useContext(MusicContext)
  if (!context) throw new Error('GameMusic is required')
  return context
}

export function MusicSwitch() {
  const { toggle, playing } = useGameMusic()
  return <button className="music-switch" type="button" aria-label={playing ? '배경음악 끄기' : '배경음악 켜기'}
    aria-pressed={playing} onClick={toggle}>{playing ? '♫ 음악 끄기' : '♫ 음악 켜기'}</button>
}
