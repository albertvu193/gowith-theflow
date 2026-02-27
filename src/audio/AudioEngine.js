// Core audio engine: transport, scheduling, rendering
import { playKick, playClap, playHihat, playPerc, playBass, playChord, playLead, playFX } from './Synthesizers.js';
import { createReverb, createDelay, createFilter, createSidechainPump, createLimiter } from './Effects.js';

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.bpm = 135;
    this.swing = 0;
    this.currentStep = 0;
    this.scheduleAheadTime = 0.1; // seconds
    this.lookahead = 25; // ms
    this.timerID = null;
    this.nextNoteTime = 0;
    this.pattern = null;
    this.onStepCallback = null;

    // Track channels
    this.trackGains = {};
    this.trackPans = {};
    this.trackMutes = {};
    this.trackSolos = {};
    this.trackEffects = {};
    this.masterGain = null;
    this.limiter = null;
    this.limiterEnabled = false;

    this.trackNames = ['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'];

    // User loop buffers
    this.userLoops = {};
  }

  async init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();

    // Create master chain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;

    this.limiter = createLimiter(this.ctx);
    this.masterGain.connect(this.limiter.input);
    this.limiter.output.connect(this.ctx.destination);

    // Create per-track channels
    for (const name of this.trackNames) {
      const gain = this.ctx.createGain();
      gain.gain.value = 0.8;
      const pan = this.ctx.createStereoPanner();
      pan.pan.value = 0;

      gain.connect(pan);
      pan.connect(this.masterGain);

      this.trackGains[name] = gain;
      this.trackPans[name] = pan;
      this.trackMutes[name] = false;
      this.trackSolos[name] = false;
      this.trackEffects[name] = { reverb: null, delay: null, filter: null, sidechain: null };
    }
  }

  setPattern(pattern) {
    this.pattern = pattern;
    if (pattern) {
      this.bpm = pattern.bpm;
      this.swing = pattern.swing || 0;
    }
  }

  getTrackDest(trackName) {
    // Check solo logic
    const anySolo = Object.values(this.trackSolos).some(s => s);
    if (anySolo && !this.trackSolos[trackName]) return null;
    if (this.trackMutes[trackName]) return null;
    return this.trackGains[trackName];
  }

  setTrackVolume(trackName, value) {
    if (this.trackGains[trackName]) {
      this.trackGains[trackName].gain.value = value;
    }
  }

  setTrackPan(trackName, value) {
    if (this.trackPans[trackName]) {
      this.trackPans[trackName].pan.value = value;
    }
  }

  setTrackMute(trackName, muted) {
    this.trackMutes[trackName] = muted;
  }

  setTrackSolo(trackName, solo) {
    this.trackSolos[trackName] = solo;
  }

  setMasterVolume(value) {
    if (this.masterGain) this.masterGain.gain.value = value;
  }

  toggleLimiter(enabled) {
    this.limiterEnabled = enabled;
    if (this.limiter) {
      if (enabled) {
        this.limiter.input.threshold.value = -3;
        this.limiter.input.ratio.value = 20;
      } else {
        this.limiter.input.threshold.value = 0;
        this.limiter.input.ratio.value = 1;
      }
    }
  }

  // Apply effect to track
  applyEffect(trackName, effectType, params) {
    const gain = this.trackGains[trackName];
    const pan = this.trackPans[trackName];
    if (!gain) return;

    // Disconnect and reconnect
    gain.disconnect();

    if (effectType === 'reverb' && params.mix > 0) {
      const reverb = createReverb(this.ctx, params.decay || 2, params.mix);
      gain.connect(reverb.input);
      reverb.output.connect(pan);
      this.trackEffects[trackName].reverb = reverb;
    } else if (effectType === 'delay' && params.mix > 0) {
      const delay = createDelay(this.ctx, params.time || 0.375, params.feedback || 0.3, params.mix);
      gain.connect(delay.input);
      delay.output.connect(pan);
      this.trackEffects[trackName].delay = delay;
    } else if (effectType === 'filter') {
      const filter = createFilter(this.ctx, params.type || 'lowpass', params.frequency || 1000, params.q || 1);
      gain.connect(filter);
      filter.connect(pan);
      this.trackEffects[trackName].filter = filter;
    } else {
      gain.connect(pan);
    }
  }

  removeEffect(trackName) {
    const gain = this.trackGains[trackName];
    const pan = this.trackPans[trackName];
    if (!gain) return;
    gain.disconnect();
    gain.connect(pan);
    this.trackEffects[trackName] = { reverb: null, delay: null, filter: null, sidechain: null };
  }

  scheduleNote(time, step) {
    if (!this.pattern) return;
    const tracks = this.pattern.tracks;

    // Apply swing to odd steps
    let swingOffset = 0;
    if (step % 2 === 1 && this.swing > 0) {
      const sixteenthDur = (60 / this.bpm) / 4;
      swingOffset = sixteenthDur * this.swing * 0.5;
    }
    const t = time + swingOffset;

    const sixteenthDur = (60 / this.bpm) / 4;

    // Kick
    const kickStep = tracks.kick[step];
    if (kickStep && this.getTrackDest('kick')) {
      if (!kickStep.probability || Math.random() < kickStep.probability) {
        playKick(this.ctx, this.getTrackDest('kick'), t, kickStep.velocity || 0.8);
      }
    }

    // Clap
    const clapStep = tracks.clap[step];
    if (clapStep && this.getTrackDest('clap')) {
      if (!clapStep.probability || Math.random() < clapStep.probability) {
        playClap(this.ctx, this.getTrackDest('clap'), t, clapStep.velocity || 0.7);
      }
    }

    // Hat
    const hatStep = tracks.hat[step];
    if (hatStep && this.getTrackDest('hat')) {
      if (!hatStep.probability || Math.random() < hatStep.probability) {
        const isOpen = step % 4 === 2 && Math.random() > 0.7;
        playHihat(this.ctx, this.getTrackDest('hat'), t, hatStep.velocity || 0.6, isOpen);
      }
    }

    // Perc
    const percStep = tracks.perc[step];
    if (percStep && this.getTrackDest('perc')) {
      if (!percStep.probability || Math.random() < percStep.probability) {
        playPerc(this.ctx, this.getTrackDest('perc'), t, percStep.velocity || 0.5);
      }
    }

    // Bass
    const bassStep = tracks.bass[step];
    if (bassStep && this.getTrackDest('bass')) {
      playBass(this.ctx, this.getTrackDest('bass'), t, bassStep.note || 36,
        bassStep.velocity || 0.7, sixteenthDur * 0.9, 'offbeat');
    }

    // Chords
    const chordStep = tracks.chords[step];
    if (chordStep && this.getTrackDest('chords')) {
      playChord(this.ctx, this.getTrackDest('chords'), t,
        chordStep.notes || [60, 64, 67], chordStep.velocity || 0.5, sixteenthDur * 2);
    }

    // Lead
    const leadStep = tracks.lead[step];
    if (leadStep && this.getTrackDest('lead')) {
      playLead(this.ctx, this.getTrackDest('lead'), t, leadStep.note || 72,
        leadStep.velocity || 0.6, sixteenthDur * 0.8, this._leadStyle || 'pluck');
    }

    // FX
    const fxStep = tracks.fx[step];
    if (fxStep && this.getTrackDest('fx')) {
      playFX(this.ctx, this.getTrackDest('fx'), t, fxStep.type || 'riser',
        sixteenthDur * 4, fxStep.velocity || 0.3);
    }

    // Play user loops if loaded
    for (const [loopName, loopData] of Object.entries(this.userLoops)) {
      if (loopData.active && step === 0 && loopData.buffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = loopData.buffer;
        src.playbackRate.value = loopData.playbackRate || 1;
        src.connect(this.masterGain);
        src.start(t);
      }
    }
  }

  scheduler() {
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      this.scheduleNote(this.nextNoteTime, this.currentStep);
      if (this.onStepCallback) {
        this.onStepCallback(this.currentStep);
      }
      const sixteenthDur = (60 / this.bpm) / 4;
      this.nextNoteTime += sixteenthDur;
      this.currentStep = (this.currentStep + 1) % 16;
    }
    this.timerID = setTimeout(() => this.scheduler(), this.lookahead);
  }

  async play() {
    if (!this.ctx) await this.init();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime;
    this.scheduler();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerID) {
      clearTimeout(this.timerID);
      this.timerID = null;
    }
    this.currentStep = 0;
  }

  setBPM(bpm) {
    this.bpm = bpm;
    if (this.pattern) this.pattern.bpm = bpm;
  }

  setLeadStyle(style) {
    this._leadStyle = style;
  }

  // Load user audio loop
  async loadUserLoop(name, arrayBuffer) {
    if (!this.ctx) await this.init();
    const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);

    // Detect tempo roughly by assuming the loop is a power-of-2 number of beats
    const duration = audioBuffer.duration;
    const bpm = this.bpm;
    const beatDur = 60 / bpm;
    const numBeats = Math.round(duration / beatDur);
    const closestBeats = Math.pow(2, Math.round(Math.log2(numBeats)));
    const idealDuration = closestBeats * beatDur;
    const playbackRate = duration / idealDuration;

    this.userLoops[name] = {
      buffer: audioBuffer,
      playbackRate,
      active: true,
      originalDuration: duration,
      detectedBeats: closestBeats,
    };

    return this.userLoops[name];
  }

  removeUserLoop(name) {
    delete this.userLoops[name];
  }

  // Offline render for WAV export
  async renderOffline(durationBars = 4) {
    const sampleRate = 44100;
    const barDuration = (60 / this.bpm) * 4; // 4 beats per bar
    const totalDuration = barDuration * durationBars;
    const offlineCtx = new OfflineAudioContext(2, sampleRate * totalDuration, sampleRate);

    // Create master gain
    const master = offlineCtx.createGain();
    master.gain.value = 0.8;

    // Create limiter
    const compressor = offlineCtx.createDynamicsCompressor();
    compressor.threshold.value = -3;
    compressor.knee.value = 0;
    compressor.ratio.value = 20;
    compressor.attack.value = 0.001;
    compressor.release.value = 0.05;
    master.connect(compressor);
    compressor.connect(offlineCtx.destination);

    // Schedule all notes
    const sixteenthDur = (60 / this.bpm) / 4;
    const totalSteps = durationBars * 16;

    for (let step = 0; step < totalSteps; step++) {
      const patternStep = step % 16;
      const time = step * sixteenthDur;

      if (this.pattern) {
        const tracks = this.pattern.tracks;

        // Kick
        const kickStep = tracks.kick[patternStep];
        if (kickStep && !this.trackMutes.kick) {
          playKick(offlineCtx, master, time, kickStep.velocity || 0.8);
        }

        // Clap
        const clapStep = tracks.clap[patternStep];
        if (clapStep && !this.trackMutes.clap) {
          playClap(offlineCtx, master, time, clapStep.velocity || 0.7);
        }

        // Hat
        const hatStep = tracks.hat[patternStep];
        if (hatStep && !this.trackMutes.hat) {
          playHihat(offlineCtx, master, time, hatStep.velocity || 0.6, false);
        }

        // Perc
        const percStep = tracks.perc[patternStep];
        if (percStep && !this.trackMutes.perc) {
          playPerc(offlineCtx, master, time, percStep.velocity || 0.5);
        }

        // Bass
        const bassStep = tracks.bass[patternStep];
        if (bassStep && !this.trackMutes.bass) {
          playBass(offlineCtx, master, time, bassStep.note || 36,
            bassStep.velocity || 0.7, sixteenthDur * 0.9);
        }

        // Chords
        const chordStep = tracks.chords[patternStep];
        if (chordStep && !this.trackMutes.chords) {
          playChord(offlineCtx, master, time,
            chordStep.notes || [60, 64, 67], chordStep.velocity || 0.5, sixteenthDur * 2);
        }

        // Lead
        const leadStep = tracks.lead[patternStep];
        if (leadStep && !this.trackMutes.lead) {
          playLead(offlineCtx, master, time, leadStep.note || 72,
            leadStep.velocity || 0.6, sixteenthDur * 0.8, this._leadStyle || 'pluck');
        }
      }
    }

    const buffer = await offlineCtx.startRendering();
    return buffer;
  }

  // Convert AudioBuffer to WAV
  audioBufferToWav(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;
    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = buffer.length * blockAlign;
    const headerSize = 44;
    const arrayBuffer = new ArrayBuffer(headerSize + dataSize);
    const view = new DataView(arrayBuffer);

    // RIFF header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(view, 8, 'WAVE');

    // fmt chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);

    // data chunk
    writeString(view, 36, 'data');
    view.setUint32(40, dataSize, true);

    // Interleave channels
    const channels = [];
    for (let ch = 0; ch < numChannels; ch++) {
      channels.push(buffer.getChannelData(ch));
    }

    let offset = 44;
    for (let i = 0; i < buffer.length; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const sample = Math.max(-1, Math.min(1, channels[ch][i]));
        const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(offset, intSample, true);
        offset += 2;
      }
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
  }
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

// Singleton
let engineInstance = null;
export function getEngine() {
  if (!engineInstance) {
    engineInstance = new AudioEngine();
  }
  return engineInstance;
}

export default AudioEngine;
