export class WeddingSynth {
  private ctx: AudioContext | null = null;
  public isPlaying = false;
  private chords = [
    [261.63, 329.63, 392.00, 523.25], // C Major
    [220.00, 261.63, 329.63, 440.00], // A Minor
    [349.23, 440.00, 523.25, 698.46], // F Major
    [293.66, 392.00, 493.88, 587.33]  // G Major
  ];
  private activeChordIdx = 0;
  private step = 0;
  private timer: any = null;
  private currentTrack: 'romantic-piano' | 'acoustic-guitar' | 'cinematic-strings' | 'upbeat-indie' = 'romantic-piano';

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
  }

  play(trackType: 'romantic-piano' | 'acoustic-guitar' | 'cinematic-strings' | 'upbeat-indie' = 'romantic-piano') {
    this.init();
    if (!this.ctx) return;
    
    // If already playing, stop first to reset track/state
    if (this.isPlaying) {
      this.stop();
    }

    this.currentTrack = trackType;
    this.isPlaying = true;
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    this.activeChordIdx = 0;
    this.step = 0;
    this.scheduler();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private playNote(freq: number, time: number, duration: number, type: 'piano' | 'guitar' | 'strings' | 'indie') {
    if (!this.ctx) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    if (type === 'piano') {
      // Warm piano blend: soft attack, sine + triangle overtone
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, time);

      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(0.18, time + 0.025);
      gainNode.gain.exponentialRampToValueAtTime(0.04, time + duration * 0.35);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration);
      osc2.stop(time + duration);

    } else if (type === 'guitar') {
      // Plucked string sound with instant attack and fast decay
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 3, time); // High frequency string pluck noise
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, time);

      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(0.22, time + 0.006);
      gainNode.gain.exponentialRampToValueAtTime(0.03, time + 0.12);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration);
      osc2.stop(time + duration);

    } else if (type === 'strings') {
      // Bowed string ensemble pad: slow attack, slow release, slightly detuned sawtooths
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, time);

      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(freq * 1.004, time); // Detuned voice
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, time);

      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(0.05, time + 1.2); // Smooth bow attack
      gainNode.gain.linearRampToValueAtTime(0.04, time + duration * 0.8);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration);
      osc2.stop(time + duration);

    } else if (type === 'indie') {
      // Upbeat indie synthpop: retro square-wave blend
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(freq, time);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, time);

      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(0.08, time + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.02, time + duration * 0.25);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + duration);
      osc2.stop(time + duration);
    }
  }

  private scheduler() {
    if (!this.isPlaying || !this.ctx) return;

    const track = this.currentTrack;
    const chord = this.chords[this.activeChordIdx];
    let nextStepDelay = 350;

    if (track === 'romantic-piano') {
      nextStepDelay = 450;
      const baseFreq = chord[this.step % chord.length];
      
      // Play a rolling piano arpeggio
      this.playNote(baseFreq, this.ctx.currentTime, 1.2, 'piano');
      
      if (this.step % 2 === 0) {
        const harmonyFreq = chord[(this.step + 1) % chord.length] * 2;
        this.playNote(harmonyFreq, this.ctx.currentTime + 0.15, 0.8, 'piano');
      }
      
      if (this.step % 8 === 0) {
        this.playNote(chord[0] / 2, this.ctx.currentTime, 2.0, 'piano');
      }

      this.step++;
      if (this.step % 8 === 0) {
        this.activeChordIdx = (this.activeChordIdx + 1) % this.chords.length;
      }

    } else if (track === 'acoustic-guitar') {
      nextStepDelay = 300;
      
      const patternIdxs = [0, 2, 1, 3, 2, 1, 3, 2];
      const noteIdx = patternIdxs[this.step % 8];
      const freq = chord[noteIdx] * (noteIdx === 3 ? 2 : 1);
      
      this.playNote(freq, this.ctx.currentTime, 0.8, 'guitar');
      
      if (this.step % 8 === 0) {
        this.playNote(chord[0] / 2, this.ctx.currentTime, 1.2, 'guitar');
      }

      this.step++;
      if (this.step % 8 === 0) {
        this.activeChordIdx = (this.activeChordIdx + 1) % this.chords.length;
      }

    } else if (track === 'cinematic-strings') {
      nextStepDelay = 1600;
      const ctx = this.ctx;
      
      chord.forEach((freq, idx) => {
        const octave = idx === 0 ? 0.5 : (idx === 3 ? 2 : 1);
        this.playNote(freq * octave, ctx.currentTime, 2.5, 'strings');
      });

      this.activeChordIdx = (this.activeChordIdx + 1) % this.chords.length;

    } else if (track === 'upbeat-indie') {
      nextStepDelay = 220;
      
      const pattern = [0, 1, 2, 1, 3, 2, 1, 2];
      const noteIdx = pattern[this.step % 8];
      const freq = chord[noteIdx] * 2;
      
      const duration = (this.step % 3 === 0) ? 0.4 : 0.2;
      this.playNote(freq, this.ctx.currentTime, duration, 'indie');
      
      if (this.step % 4 === 0) {
        this.playNote(chord[0] / 2, this.ctx.currentTime, 0.4, 'indie');
      }

      this.step++;
      if (this.step % 16 === 0) {
        this.activeChordIdx = (this.activeChordIdx + 1) % this.chords.length;
      }
    }

    this.timer = setTimeout(() => this.scheduler(), nextStepDelay);
  }
}

export const synthPlayer = new WeddingSynth();
export default synthPlayer;
