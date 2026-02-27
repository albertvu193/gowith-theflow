// Procedural drum and synth synthesis using WebAudio API

export function playKick(ctx, dest, time, velocity = 1.0) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();

  // Sub body
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.07);
  osc.frequency.exponentialRampToValueAtTime(30, time + 0.2);
  gain.gain.setValueAtTime(0.9 * velocity, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.35);

  // Click transient
  clickOsc.type = 'square';
  clickOsc.frequency.setValueAtTime(800, time);
  clickOsc.frequency.exponentialRampToValueAtTime(100, time + 0.02);
  clickGain.gain.setValueAtTime(0.4 * velocity, time);
  clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
  clickOsc.connect(clickGain);
  clickGain.connect(dest);
  clickOsc.start(time);
  clickOsc.stop(time + 0.04);
}

export function playClap(ctx, dest, time, velocity = 1.0) {
  // Multiple noise bursts for clap texture
  for (let i = 0; i < 3; i++) {
    const bufferSize = ctx.sampleRate * 0.04;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let j = 0; j < bufferSize; j++) {
      data[j] = (Math.random() * 2 - 1);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2000 + i * 500;
    filter.Q.value = 1.5;

    const gain = ctx.createGain();
    const offset = i * 0.008;
    gain.gain.setValueAtTime(0, time + offset);
    gain.gain.linearRampToValueAtTime(0.7 * velocity, time + offset + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.001, time + offset + 0.12);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    source.start(time + offset);
    source.stop(time + offset + 0.15);
  }
}

export function playHihat(ctx, dest, time, velocity = 1.0, open = false) {
  const bufferSize = ctx.sampleRate * (open ? 0.15 : 0.05);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let j = 0; j < bufferSize; j++) {
    data[j] = (Math.random() * 2 - 1);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const hpFilter = ctx.createBiquadFilter();
  hpFilter.type = 'highpass';
  hpFilter.frequency.value = 7000;

  const bpFilter = ctx.createBiquadFilter();
  bpFilter.type = 'bandpass';
  bpFilter.frequency.value = 10000;
  bpFilter.Q.value = 1;

  const gain = ctx.createGain();
  const dur = open ? 0.2 : 0.06;
  gain.gain.setValueAtTime(0.35 * velocity, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  source.connect(hpFilter);
  hpFilter.connect(bpFilter);
  bpFilter.connect(gain);
  gain.connect(dest);
  source.start(time);
  source.stop(time + dur + 0.01);
}

export function playPerc(ctx, dest, time, velocity = 1.0) {
  // Conga-like percussion
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(350, time);
  osc.frequency.exponentialRampToValueAtTime(180, time + 0.05);
  gain.gain.setValueAtTime(0.5 * velocity, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.15);
}

// Note frequencies
const NOTE_FREQS = {};
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
for (let octave = 0; octave <= 8; octave++) {
  for (let i = 0; i < 12; i++) {
    const note = NOTE_NAMES[i] + octave;
    NOTE_FREQS[note] = 440 * Math.pow(2, (octave - 4) * 12 + i - 9) / 12;
  }
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function playBass(ctx, dest, time, midiNote = 36, velocity = 1.0, duration = 0.2, style = 'offbeat') {
  const freq = midiToFreq(midiNote);
  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, time);
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(freq * 0.998, time); // slight detune

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, time);
  filter.frequency.exponentialRampToValueAtTime(200, time + duration * 0.8);
  filter.Q.value = 4;

  gain.gain.setValueAtTime(0.6 * velocity, time);
  gain.gain.setValueAtTime(0.6 * velocity, time + duration * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  osc.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc2.start(time);
  osc.stop(time + duration + 0.01);
  osc2.stop(time + duration + 0.01);
}

export function playChord(ctx, dest, time, midiNotes = [60, 64, 67], velocity = 0.5, duration = 0.5, type = 'pad') {
  midiNotes.forEach((note, i) => {
    const freq = midiToFreq(note);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'pad') {
      osc.type = 'sawtooth';
      const detune = (i % 2 === 0 ? 5 : -5);
      osc.detune.setValueAtTime(detune, time);
    } else {
      osc.type = 'triangle';
    }

    osc.frequency.setValueAtTime(freq, time);

    const vol = (velocity * 0.2) / midiNotes.length;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.02);
    gain.gain.setValueAtTime(vol, time + duration * 0.8);
    gain.gain.linearRampToValueAtTime(0, time + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, time);
    filter.Q.value = 0.5;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  });
}

export function playLead(ctx, dest, time, midiNote = 72, velocity = 0.7, duration = 0.15, style = 'pluck') {
  const freq = midiToFreq(midiNote);

  if (style === 'pluck') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4000, time);
    filter.frequency.exponentialRampToValueAtTime(500, time + duration * 0.5);
    filter.Q.value = 6;

    gain.gain.setValueAtTime(0.4 * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.01);
  } else if (style === 'saw') {
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(freq * 1.005, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, time);
    filter.Q.value = 3;

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3 * velocity, time + 0.01);
    gain.gain.setValueAtTime(0.3 * velocity, time + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc2.start(time);
    osc.stop(time + duration + 0.01);
    osc2.stop(time + duration + 0.01);
  } else {
    // vocal-chop-like: formant filter
    const osc = ctx.createOscillator();
    const f1 = ctx.createBiquadFilter();
    const f2 = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(700, time);
    f1.frequency.linearRampToValueAtTime(1200, time + duration * 0.5);
    f1.Q.value = 5;

    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1500, time);
    f2.Q.value = 3;

    gain.gain.setValueAtTime(0.5 * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(f1);
    osc.connect(f2);
    const merge = ctx.createGain();
    merge.gain.value = 0.5;
    f1.connect(merge);
    f2.connect(merge);
    merge.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.01);
  }
}

export function playFX(ctx, dest, time, type = 'riser', duration = 2.0, velocity = 0.5) {
  if (type === 'riser') {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, time);
    osc.frequency.exponentialRampToValueAtTime(2000, time + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, time);
    filter.frequency.exponentialRampToValueAtTime(8000, time + duration);
    filter.Q.value = 5;

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3 * velocity, time + duration * 0.8);
    gain.gain.linearRampToValueAtTime(0, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.01);
  } else if (type === 'impact') {
    const bufSize = ctx.sampleRate * 0.5;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(5000, time);
    filter.frequency.exponentialRampToValueAtTime(100, time + 0.3);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.5 * velocity, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(time);
    src.stop(time + 0.6);
  }
}

export { midiToFreq };
