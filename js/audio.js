// ============================================================
// SPACE DODGE — Audio Manager
// Procedural chiptune BGM + SFX via Web Audio API
// ============================================================

class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.muted = false;
    this.bgmPlaying = false;
    this.bgmNodes = [];
    this.bgmInterval = null;

    this.warningInterval = 800;
    this.warningTimer = 0;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.ctx.destination);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = 0.25;
    this.bgmGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.6;
    this.sfxGain.connect(this.masterGain);
  }

  ensureResumed() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 0.5;
    }
    return this.muted;
  }

  playBGM() {
    this.init();
    this.ensureResumed();
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this._startBGMLoop();
  }

  pauseBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.bgmPlaying = false;
    this._stopBGMNodes();
  }

  resumeBGM() {
    if (!this.bgmPlaying) {
      this.bgmPlaying = true;
      this._startBGMLoop();
    }
  }

  stopBGM() {
    this.pauseBGM();
  }

  _stopBGMNodes() {
    for (const node of this.bgmNodes) {
      try { node.stop(); } catch (e) { }
    }
    this.bgmNodes = [];
  }

  _startBGMLoop() {
    if (!this.ctx) return;

    const bassLine = [
      36, 36, 38, 38, 40, 40, 38, 38,
      36, 36, 33, 33, 35, 35, 31, 31,
      36, 36, 38, 38, 40, 40, 43, 43,
      41, 41, 40, 40, 38, 38, 36, 36,
    ];

    const melody = [
      60, 0, 64, 0, 67, 0, 72, 0,
      71, 0, 69, 0, 67, 0, 64, 0,
      60, 0, 62, 0, 64, 0, 67, 0,
      65, 0, 64, 0, 62, 0, 60, 0,
    ];

    const arpeggio = [
      72, 76, 79, 76, 72, 76, 79, 76,
      71, 74, 79, 74, 71, 74, 79, 74,
      72, 76, 79, 76, 72, 76, 79, 76,
      69, 72, 77, 72, 69, 72, 77, 72,
    ];

    const tempo = 140;
    const stepDuration = 60 / tempo / 2;
    let step = 0;

    const playStep = () => {
      if (!this.bgmPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const idx = step % bassLine.length;

      if (bassLine[idx] > 0) {
        this._playNote('square', this._midiToFreq(bassLine[idx]), now, stepDuration * 0.8, 0.15, this.bgmGain);
      }

      if (melody[idx] > 0) {
        this._playNote('square', this._midiToFreq(melody[idx]), now, stepDuration * 0.6, 0.10, this.bgmGain);
      }

      if (arpeggio[idx] > 0) {
        this._playNote('triangle', this._midiToFreq(arpeggio[idx]), now, stepDuration * 0.4, 0.06, this.bgmGain);
      }

      if (idx % 4 === 0) {
        this._playNoise(now, 0.05, 0.08, this.bgmGain);
      }
      if (idx % 2 === 0) {
        this._playNoise(now, 0.02, 0.04, this.bgmGain);
      }

      step++;
    };

    this.bgmInterval = setInterval(playStep, stepDuration * 1000);
    playStep();
  }

  playSFX(type) {
    this.init();
    this.ensureResumed();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    switch (type) {
      case 'collect': this._sfxCollect(now); break;
      case 'turbo': this._sfxTurbo(now); break;
      case 'explosion': this._sfxExplosion(now); break;
      case 'shield': this._sfxShield(now); break;
      case 'saveSuccess': this._sfxVictory(now); break;
      case 'hit': this._sfxHit(now); break;
      case 'break': this._sfxBreak(now); break;
    }
  }

  _sfxCollect(now) {
    this._playNote('square', 880, now, 0.05, 0.2, this.sfxGain);
    this._playNote('square', 1100, now + 0.06, 0.05, 0.2, this.sfxGain);
    this._playNote('square', 1320, now + 0.12, 0.08, 0.15, this.sfxGain);
  }

  _sfxTurbo(now) {
    this._playNote('sawtooth', 80, now, 0.3, 0.3, this.sfxGain);
    this._playNote('sawtooth', 120, now, 0.2, 0.2, this.sfxGain);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.4);
    this._playNoise(now, 0.15, 0.15, this.sfxGain);
  }

  _sfxExplosion(now) {
    this._playNoise(now, 0.4, 0.4, this.sfxGain);
    this._playNote('square', 60, now, 0.3, 0.3, this.sfxGain);
    this._playNote('square', 40, now + 0.1, 0.3, 0.2, this.sfxGain);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  _sfxShield(now) {
    this._playNote('sine', 440, now, 0.1, 0.15, this.sfxGain);
    this._playNote('sine', 660, now + 0.08, 0.1, 0.15, this.sfxGain);
    this._playNote('sine', 880, now + 0.16, 0.15, 0.12, this.sfxGain);
    this._playNote('triangle', 1320, now + 0.24, 0.2, 0.08, this.sfxGain);
  }

  _sfxVictory(now) {
    this._playNote('square', 523, now, 0.15, 0.2, this.sfxGain);
    this._playNote('square', 659, now + 0.15, 0.15, 0.2, this.sfxGain);
    this._playNote('square', 784, now + 0.30, 0.15, 0.2, this.sfxGain);
    this._playNote('square', 1047, now + 0.45, 0.3, 0.25, this.sfxGain);
    this._playNote('triangle', 523, now, 0.6, 0.1, this.sfxGain);
  }

  _sfxHit(now) {
    this._playNoise(now, 0.15, 0.3, this.sfxGain);
    this._playNote('square', 150, now, 0.1, 0.3, this.sfxGain);
    this._playNote('sawtooth', 80, now + 0.05, 0.15, 0.3, this.sfxGain);
  }

  _sfxBreak(now) {
    this._playNoise(now, 0.1, 0.2, this.sfxGain);
    this._playNote('triangle', 300, now, 0.1, 0.2, this.sfxGain);
    this._playNote('sawtooth', 500, now, 0.05, 0.15, this.sfxGain);
  }

  triggerWarning(deltaTime) {
    this.warningTimer += deltaTime;
    if (this.warningTimer >= this.warningInterval) {
      this.warningTimer = 0;
      this.init();
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this._playNote('square', 220, now, 0.08, 0.15, this.sfxGain);
        this._playNote('square', 200, now + 0.1, 0.08, 0.1, this.sfxGain);
      }
    }
  }

  _playNote(waveType, freq, startTime, duration, volume, destination) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = waveType;
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.005);
    gain.gain.setValueAtTime(volume, startTime + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  _playNoise(startTime, duration, volume, destination) {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1);
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    source.start(startTime);
    source.stop(startTime + duration + 0.01);
  }

  _midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
}
