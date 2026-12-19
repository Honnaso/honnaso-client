export type SpeechVoice = 'santa' | 'default'

// 산타 목소리 후보. Rocko(macOS 기본 한국어 남자 음성)를 먼저 쓰고,
// 없는 기기에서는 다른 한국어 남자 음성으로 내려간다.
const SANTA_VOICE_PREFERENCE = [
  /Rocko/i,
  /InJoon.*Natural/i,
  /Hyunsu.*Natural/i,
  /BongJin|GookMin|InJoon|Hyunsu/i,
  /Minsu|민수/i,
  /Reed/i,
  /Eddy/i,
  /Grandpa/i,
]

let voices: SpeechSynthesisVoice[] = []

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  voices = window.speechSynthesis.getVoices()
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
}

export function pickSantaVoice(available: readonly SpeechSynthesisVoice[]) {
  const korean = available.filter((voice) => voice.lang.replace('_', '-').toLowerCase().startsWith('ko'))
  for (const pattern of SANTA_VOICE_PREFERENCE) {
    const found = korean.find((voice) => pattern.test(voice.name))
    if (found) return found
  }
  return null
}

/** 말하듯 들리도록 문장 단위로 나누고, TTS가 그대로 읽어 버리는 기호를 정리한다 */
export function speechChunks(text: string) {
  return text
    .replace(/[~～]+/g, '')
    .replace(/…+|\.{2,}/g, ', ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}♥]/gu, '')
    .split(/(?<=[.!?。])\s+|\n+/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter((part) => /[0-9A-Za-z가-힣]/.test(part))
}

const SENTENCE_PAUSE_MS = 260

export function speakKorean(text: string, pitch: number, onSpeaking?: (speaking: boolean) => void, voice: SpeechVoice = 'default') {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return
  const synth = window.speechSynthesis
  const parts = speechChunks(text)
  if (!parts.length) return

  if (!voices.length) loadVoices()
  const santa = voice === 'santa' ? pickSantaVoice(voices) : null
  let cancelled = false
  let started = false
  let pause: number | undefined

  const stale = window.setTimeout(() => stop(), 2500)
  const clear = () => window.clearTimeout(stale)
  const stop = () => {
    cancelled = true
    clear()
    window.clearTimeout(pause)
    onSpeaking?.(false)
    synth.cancel()
  }

  const say = (index: number) => {
    if (cancelled) return
    const utterance = new SpeechSynthesisUtterance(parts[index])
    utterance.lang = 'ko-KR'
    if (santa) {
      // 찾은 남자 음성은 음높이를 건드리지 않고 조금 느리게 읽어야 덜 기계적으로 들린다
      utterance.voice = santa
      utterance.pitch = 1
      utterance.rate = 0.93
    } else utterance.pitch = pitch
    utterance.onstart = () => {
      clear()
      if (cancelled || started) return
      started = true
      onSpeaking?.(true)
    }
    utterance.onend = () => {
      if (cancelled) return
      if (index + 1 < parts.length) pause = window.setTimeout(() => say(index + 1), SENTENCE_PAUSE_MS)
      else {
        clear()
        onSpeaking?.(false)
      }
    }
    utterance.onerror = () => {
      clear()
      if (!cancelled) onSpeaking?.(false)
      cancelled = true
    }
    try {
      synth.speak(utterance)
    } catch {
      clear()
      cancelled = true
    }
  }

  say(0)
  return stop
}
