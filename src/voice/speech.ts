export function speakKorean(text: string, pitch: number, onSpeaking?: (speaking: boolean) => void) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return
  const synth = window.speechSynthesis
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.pitch = pitch
  let cancelled = false
  const stop = () => {
    cancelled = true
    clear()
    onSpeaking?.(false)
    synth.cancel()
  }
  const stale = window.setTimeout(stop, 2500)
  const clear = () => window.clearTimeout(stale)
  utterance.onstart = () => {
    clear()
    if (!cancelled) onSpeaking?.(true)
  }
  const finish = () => {
    clear()
    if (!cancelled) onSpeaking?.(false)
  }
  utterance.onend = finish
  utterance.onerror = finish
  try {
    synth.speak(utterance)
  } catch {
    clear()
    return
  }
  return stop
}
