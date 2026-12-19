export function speakKorean(text: string, pitch: number) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return
  const synth = window.speechSynthesis
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.pitch = pitch
  const stale = window.setTimeout(() => synth.cancel(), 2500)
  const clear = () => window.clearTimeout(stale)
  utterance.onstart = clear
  utterance.onend = clear
  utterance.onerror = clear
  try {
    synth.speak(utterance)
  } catch {
    clear()
    return
  }
  return () => {
    clear()
    synth.cancel()
  }
}
