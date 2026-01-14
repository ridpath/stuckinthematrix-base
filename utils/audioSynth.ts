
// A singleton audio engine for procedural sound generation
class AudioSynth {
    ctx: AudioContext | null = null;
    masterGain: GainNode | null = null;
    humOsc: OscillatorNode | null = null;
    isRetro: boolean = false;
    
    constructor() {
      // Lazy init to handle browser autoplay policies
    }
  
    init() {
      if (this.ctx) return;
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.15; // Keep it subtle
      this.masterGain.connect(this.ctx.destination);
      this.startAmbientHum();
    }

    setRetroMode(enabled: boolean) {
        this.isRetro = enabled;
        if (this.humOsc && this.ctx) {
            this.humOsc.type = enabled ? 'square' : 'sawtooth';
            if (enabled) {
                this.humOsc.frequency.setTargetAtTime(50, this.ctx.currentTime, 0.1); // Lower rumble
            }
        }
    }
  
    startAmbientHum() {
      if (!this.ctx || !this.masterGain) return;
      // 60Hz Mains Hum (The sound of "The Machine")
      this.humOsc = this.ctx.createOscillator();
      this.humOsc.type = this.isRetro ? 'square' : 'sawtooth';
      this.humOsc.frequency.value = 60; 
      
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.05;
      
      // Filter to make it muddy/dark
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 120;
  
      this.humOsc.connect(filter);
      filter.connect(humGain);
      humGain.connect(this.masterGain);
      this.humOsc.start();
    }
  
    updateHum(clarity: number) {
      if (!this.humOsc || !this.ctx || this.isRetro) return;
      // As user ascends (clarity 0->1), sound goes from Sawtooth (Harsh) to Sine (Pure)
      // and frequency rises to a "spiritual" 432Hz or similar
      if (clarity > 0.8) this.humOsc.type = 'sine';
      else this.humOsc.type = 'sawtooth';
  
      const targetFreq = 60 + (clarity * 100); 
      this.humOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 2);
    }
  
    playGlitch() {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = this.isRetro ? 'square' : 'square';
      // Random erratic frequency
      osc.frequency.setValueAtTime(100 + Math.random() * 500, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    }
  
    playScan(freq: number = 800) {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.isRetro ? 'square' : 'sine';
      osc.frequency.setValueAtTime(this.isRetro ? freq / 2 : freq, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    }
  
    playSuccess() {
      if (!this.ctx || !this.masterGain) return;
      // A major triad arpeggio
      [440, 554, 659].forEach((f, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = this.isRetro ? 'square' : 'triangle';
        osc.frequency.value = f;
        
        const start = this.ctx!.currentTime + (i * 0.1);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.1, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 1.0);
        
        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(start);
        osc.stop(start + 1.0);
      });
    }

    playTyping() {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        // High pitched click
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(2000 + Math.random()*500, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.03);
    }

    speak(text: string, pitch: number = 1.0, rate: number = 1.0) {
        if (!('speechSynthesis' in window)) {
            console.warn('Speech synthesis not supported');
            return;
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.pitch = pitch;
        utterance.rate = rate;
        utterance.volume = 0.7;
        
        window.speechSynthesis.cancel(); // Stop any ongoing speech
        window.speechSynthesis.speak(utterance);
    }
  }
  
  export const synth = new AudioSynth();
