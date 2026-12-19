// Two overlapping read heads keep playback continuous as the delay wraps.
// The increasing delay makes each head read at 0.75 times the input rate.
class PitchShift extends AudioWorkletProcessor {
  constructor() {
    super()
    this.window = Math.round(sampleRate * 0.04)
    this.buffer = new Float32Array(this.window + 4)
    this.write = 0
    this.phase = 0
  }

  read(phase) {
    const buffer = this.buffer
    const position = (this.write + buffer.length - 1 - phase * this.window) % buffer.length
    const left = Math.floor(position)
    const fraction = position - left
    return buffer[left] * (1 - fraction) + buffer[(left + 1) % buffer.length] * fraction
  }

  process(inputs, outputs) {
    const input = inputs[0]?.[0]
    const output = outputs[0][0]
    for (let index = 0; index < output.length; index++) {
      this.buffer[this.write] = input?.[index] ?? 0
      const weight = Math.sin(Math.PI * this.phase) ** 2
      const otherPhase = (this.phase + 0.5) % 1
      output[index] = this.read(this.phase) * weight + this.read(otherPhase) * (1 - weight)
      this.write = (this.write + 1) % this.buffer.length
      this.phase = (this.phase + 0.25 / this.window) % 1
    }
    return true
  }
}

registerProcessor('honnaso-pitch', PitchShift)
