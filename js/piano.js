/**
 * Web Audio API gentle romantic piano/harp arpeggio synthesizer.
 */
export class RomanticPiano {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.timerId = null;
    this.playing = false;
    this.step = 0;

    // Fmaj7 -> G6 -> Em7 -> Am7 romantic arpeggio (MIDI notes)
    this.sequence = [
      53, 60, 64, 69, 72, 69, 64, 60,
      55, 62, 67, 71, 74, 71, 67, 62,
      52, 59, 64, 67, 71, 67, 64, 59,
      57, 64, 69, 72, 76, 72, 69, 64,
    ];
  }

  _midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  _ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.28;

    // Warm low-pass filter + subtle feedback delay for dreamy room ambience
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2200;

    const delay = this.ctx.createDelay();
    delay.delayTime.value = 0.34;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayWet = this.ctx.createGain();
    delayWet.gain.value = 0.24;

    filter.connect(this.master);
    filter.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(this.master);

    this.master.connect(this.ctx.destination);
    this.inputNode = filter;
  }

  _playNote(midi, isBass) {
    if (!this.ctx || !this.playing) return;
    const now = this.ctx.currentTime;
    const freq = this._midiToFreq(midi);
    const dur = isBass ? 2.8 : 1.7;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    const peak = isBass ? 0.32 : 0.19;
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(peak, now + 0.025);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(peak * 0.25, now + 0.018);
    g2.gain.exponentialRampToValueAtTime(0.0004, now + dur * 0.55);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.inputNode);
    g2.connect(this.inputNode);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  async toggle() {
    if (this.playing) {
      this.stop();
      return false;
    }
    this._ensureContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.playing = true;
    const tick = () => {
      if (!this.playing) return;
      const idx = this.step % this.sequence.length;
      this._playNote(this.sequence[idx], idx % 8 === 0);
      this.step++;
      this.timerId = window.setTimeout(tick, 380);
    };
    tick();
    return true;
  }

  stop() {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
