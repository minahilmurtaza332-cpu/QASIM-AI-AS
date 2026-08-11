// Web Audio API Synthesizer for JARVIS Built-in Music Player

class MusicSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private currentTrackId: string = 'cyber_synth';
  private timerId: number | null = null;
  private step: number = 0;

  public onTrackChange?: (trackName: string, isPlaying: boolean) => void;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentTrack(): string {
    return this.currentTrackId;
  }

  public playTrack(trackId?: string) {
    this.initCtx();
    if (!this.ctx) return;

    if (trackId) {
      this.currentTrackId = trackId;
    }

    this.stopTrack();
    this.isPlaying = true;
    this.step = 0;

    if (this.onTrackChange) {
      this.onTrackChange(this.currentTrackId, true);
    }

    const bpm = this.currentTrackId === 'chill_ambient' ? 80 : 120;
    const intervalMs = (60 / bpm / 2) * 1000;

    this.timerId = window.setInterval(() => {
      this.playNextStep();
    }, intervalMs);
  }

  public stopTrack() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isPlaying = false;
    if (this.onTrackChange) {
      this.onTrackChange(this.currentTrackId, false);
    }
  }

  public togglePlay(trackId?: string) {
    if (this.isPlaying) {
      this.stopTrack();
    } else {
      this.playTrack(trackId || this.currentTrackId);
    }
  }

  private playNextStep() {
    if (!this.ctx || !this.isPlaying) return;

    try {
      const now = this.ctx.currentTime;

      if (this.currentTrackId === 'cyber_synth') {
        // Cyber Synth track: Pentatonic melody + Bass
        const bassNotes = [110, 110, 146.83, 130.81]; // A2, A2, D3, C3
        const melodyNotes = [440, 523.25, 659.25, 587.33, 659.25, 783.99, 659.25, 523.25]; // A4, C5, E5, D5, E5, G5, E5, C5

        // Bass beat every 2 steps
        if (this.step % 2 === 0) {
          const bassFreq = bassNotes[Math.floor(this.step / 2) % bassNotes.length];
          this.playOscillator(bassFreq, 'sawtooth', 0.25, 0.15, now);
        }

        // Melody note
        const melFreq = melodyNotes[this.step % melodyNotes.length];
        this.playOscillator(melFreq, 'sine', 0.15, 0.1, now);

        // Hi-hat noise on odd steps
        if (this.step % 2 === 1) {
          this.playHiHat(now, 0.05);
        }

      } else if (this.currentTrackId === 'chill_ambient') {
        // Ambient track: Soft smooth chords
        const ambientChords = [
          [261.63, 329.63, 392.00], // C major
          [220.00, 261.63, 329.63], // A minor
          [174.61, 220.00, 261.63], // F major
          [196.00, 246.94, 293.66], // G major
        ];

        if (this.step % 4 === 0) {
          const chord = ambientChords[Math.floor(this.step / 4) % ambientChords.length];
          chord.forEach(freq => {
            this.playOscillator(freq, 'triangle', 0.8, 0.08, now);
          });
        }
      } else {
        // Heroic Stark Industrial Anthem
        const starkNotes = [220, 277.18, 329.63, 440, 329.63, 277.18];
        const freq = starkNotes[this.step % starkNotes.length];
        this.playOscillator(freq, 'square', 0.2, 0.1, now);

        if (this.step % 2 === 0) {
          this.playOscillator(110, 'sawtooth', 0.3, 0.2, now);
        }
      }

      this.step = (this.step + 1) % 64;
    } catch (err) {
      console.warn('Synth playback frame error:', err);
    }
  }

  private playOscillator(freq: number, type: OscillatorType, duration: number, gainVal: number, startTime: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(gainVal, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  private playHiHat(startTime: number, duration: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(8000, startTime);
    gain.gain.setValueAtTime(0.03, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

export const musicSynth = new MusicSynthesizer();
