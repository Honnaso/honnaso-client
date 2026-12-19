import { useEffect, useState } from 'react'

export function GiftBox({ open }: { open: () => void }) {
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    if (!opening) return
    const timer = window.setTimeout(open, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 850)
    return () => window.clearTimeout(timer)
  }, [opening, open])

  return <div className="gift-scene" data-opening={opening}>
    <button type="button" className="gift-art" aria-label="선물 상자 열기" disabled={opening} onClick={() => setOpening(true)}>
      <img className="gift-clay" src="/honnaso/props/gift.png" alt="" />
      <span className="envelope gift-letter first"><i /><b /></span>
      <span className="envelope gift-letter second"><i /><b /></span>
    </button>
    <button type="button" className="primary-action" disabled={opening} onClick={() => setOpening(true)}>
      {opening ? '선물 여는 중' : '선물 열기'}
    </button>
  </div>
}
