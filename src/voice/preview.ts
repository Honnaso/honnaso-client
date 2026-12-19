import workletUrl from './pitch.worklet.js?url&no-inline'

export async function startVoicePreview(
  player: HTMLAudioElement,
  signal: AbortSignal,
  onFailure: () => void,
): Promise<MediaStreamTrack> {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
    throw new Error('이 브라우저에서 마이크를 쓸 수 없어요. HTTPS 주소로 열었는지 확인해 주세요.')
  }
  signal.throwIfAborted()
  const context = new AudioContext()
  let microphone: MediaStream | undefined
  let output: MediaStream | undefined
  let stopped = false

  function stop() {
    if (stopped) return
    stopped = true
    signal.removeEventListener('abort', stop)
    player.pause()
    player.srcObject = null
    for (const track of output?.getTracks() ?? []) track.stop()
    for (const track of microphone?.getTracks() ?? []) track.stop()
    if (context.state !== 'closed') void context.close().catch(() => {})
  }

  function fail() {
    if (stopped) return
    stop()
    onFailure()
  }

  signal.addEventListener('abort', stop, { once: true })

  try {
    if (!context.audioWorklet) throw new Error('이 브라우저는 음성 변조를 지원하지 않아요.')
    // Called from the button gesture so Safari can activate Web Audio.
    await context.resume()
    signal.throwIfAborted()
    await context.audioWorklet.addModule(workletUrl)
    signal.throwIfAborted()
    microphone = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, channelCount: 1 },
      video: false,
    })
    if (signal.aborted) {
      for (const track of microphone.getTracks()) track.stop()
      signal.throwIfAborted()
    }

    const source = context.createMediaStreamSource(microphone)
    const pitch = new AudioWorkletNode(context, 'honnaso-pitch', {
      channelCount: 1,
      channelCountMode: 'explicit',
      outputChannelCount: [1],
    })
    const destination = context.createMediaStreamDestination()
    destination.channelCount = 1
    output = destination.stream
    const [processedTrack] = output.getAudioTracks()
    const [inputTrack] = microphone.getAudioTracks()
    if (!processedTrack || inputTrack?.readyState !== 'live' || context.state !== 'running') {
      throw new Error('변조된 트랙을 만들 수 없어요.')
    }

    pitch.addEventListener('processorerror', fail, { once: true })
    inputTrack.addEventListener('ended', fail, { once: true })
    context.addEventListener('statechange', () => {
      if (context.state !== 'running') fail()
    })
    source.connect(pitch).connect(destination)

    player.srcObject = output
    await player.play()
    signal.throwIfAborted()
    if (stopped) throw new Error('변조음 재생이 중단됐어요.')
    return processedTrack
  } catch (error) {
    stop()
    throw error
  }
}
