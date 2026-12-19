import { prepareShiftedVoice } from './prepareShiftedVoice'

export async function startVoicePreview(
  player: HTMLAudioElement,
  signal: AbortSignal,
  onFailure: () => void,
) {
  const session = new AbortController()
  const stop = () => {
    signal.removeEventListener('abort', stop)
    session.abort()
    player.pause()
    player.srcObject = null
  }
  signal.throwIfAborted()
  signal.addEventListener('abort', stop, { once: true })
  try {
    const { stream } = await prepareShiftedVoice(session.signal, () => {
      stop()
      onFailure()
    })
    session.signal.throwIfAborted()
    player.srcObject = stream
    await player.play()
    session.signal.throwIfAborted()
  } catch (error) {
    if (!session.signal.aborted) stop()
    throw error
  }
}
