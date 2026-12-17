// Procedural Web Audio engine with Dynamics Compression + Retro Delay Bus
const SFX_MUTE_KEY = 'matrix_breach_sfx_muted_v1';

function readInitialMuted(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(SFX_MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

class AudioSynth {
  ctx: AudioContext | null = null;
  masterGain: GainNode | null = null;
  compressor: DynamicsCompressorNode | null = null;
  delayNode: DelayNode | null = null;
  humOsc: OscillatorNode | null = null;
  isRetro: boolean = false;
  muted: boolean = readInitialMuted();

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.ratio.value = 6;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.16;

    // Subtle cyber-space echo bus
    this.delayNode = this.ctx.createDelay(0.5);
    this.delayNode.delayTime.value = 0.16;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.22;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1800;

    this.delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(this.delayNode);
    delayFilter.connect(this.compressor);

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.startAmbientHum();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(SFX_MUTE_KEY, muted ? '1' : '0');
    } catch {
      // storage blocked: the in-memory setting still applies for this session
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.16, this.ctx.currentTime, 0.04);
    }
  }

  isMuted() {
    return this.muted;
  }

  setRetroMode(enabled: boolean) {
    this.isRetro = enabled;
    if (this.humOsc && this.ctx) {
      this.humOsc.type = enabled ? 'square' : 'sawtooth';
      if (enabled) {
        this.humOsc.frequency.setTargetAtTime(55, this.ctx.currentTime, 0.1);
      }
    }
  }

  startAmbientHum() {
    if (!this.ctx || !this.compressor) return;
    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = this.isRetro ? 'square' : 'sawtooth';
    this.humOsc.frequency.value = 55;

    const humGain = this.ctx.createGain();
    humGain.gain.value = 0.045;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 110;

    this.humOsc.connect(filter);
    filter.connect(humGain);
    humGain.connect(this.compressor);
    this.humOsc.start();
  }

  updateHum(clarity: number) {
    if (!this.humOsc || !this.ctx || this.isRetro) return;
    this.humOsc.type = clarity > 0.75 ? 'sine' : 'sawtooth';
    const targetFreq = 55 + clarity * 55;
    this.humOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 1.5);
  }

  private routeFX(node: AudioNode, withEcho = false) {
    if (!this.compressor) return;
    node.connect(this.compressor);
    if (withEcho && this.delayNode) {
      node.connect(this.delayNode);
    }
  }

  playGlitch() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140 + Math.random() * 420, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    this.routeFX(gain, true);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playScan(freq: number = 880) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = this.isRetro ? 'square' : 'sine';
    osc.frequency.setValueAtTime(this.isRetro ? freq * 0.6 : freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.06);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    this.routeFX(gain, false);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playLaser() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.11);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    this.routeFX(gain, true);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playUnlock() {
    if (!this.ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const now = this.ctx!.currentTime + i * 0.055;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      this.routeFX(gain, true);
      osc.start(now);
      osc.stop(now + 0.25);
    });
  }

  playSuccess() {
    if (!this.ctx) return;
    // 90s Keygen / Cyberpunk Victory Arpeggio
    const notes = this.isRetro
      ? [330, 440, 554.37, 659.25, 880]
      : [440, 554.37, 659.25, 880, 1108.73];

    notes.forEach((f, i) => {
      const start = this.ctx!.currentTime + i * 0.08;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = this.isRetro ? 'square' : 'triangle';
      osc.frequency.value = f;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.13, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

      osc.connect(gain);
      this.routeFX(gain, true);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  }

  playDialup() {
    if (!this.ctx) return;
    // Classic 90s DTMF + carrier chirp
    const tones = [1209, 1477, 1336, 2100, 1850, 2400];
    tones.forEach((f, i) => {
      const start = this.ctx!.currentTime + i * 0.07;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.065);
      osc.connect(gain);
      this.routeFX(gain, false);
      osc.start(start);
      osc.stop(start + 0.065);
    });
  }

  playTyping() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1900 + Math.random() * 600, now);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(gain);
    this.routeFX(gain, false);
    osc.start(now);
    osc.stop(now + 0.025);
  }

  speak(text: string, pitch: number = 1.0, rate: number = 1.0) {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = pitch;
    utterance.rate = rate;
    utterance.volume = this.muted ? 0 : 0.7;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
}

export const synth = new AudioSynth();