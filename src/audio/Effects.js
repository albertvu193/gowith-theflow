// WebAudio effects: reverb, delay, filter, sidechain pump, limiter

export function createReverb(ctx, decay = 2.0, mix = 0.3) {
  const convolver = ctx.createConvolver();
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * decay;
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
    }
  }
  convolver.buffer = impulse;

  const dry = ctx.createGain();
  dry.gain.value = 1 - mix;
  const wet = ctx.createGain();
  wet.gain.value = mix;
  const input = ctx.createGain();
  const output = ctx.createGain();

  input.connect(dry);
  dry.connect(output);
  input.connect(convolver);
  convolver.connect(wet);
  wet.connect(output);

  return { input, output, wet, dry, convolver };
}

export function createDelay(ctx, time = 0.375, feedback = 0.3, mix = 0.2) {
  const delay = ctx.createDelay(2.0);
  delay.delayTime.value = time;

  const feedbackGain = ctx.createGain();
  feedbackGain.gain.value = feedback;

  const dry = ctx.createGain();
  dry.gain.value = 1 - mix;
  const wet = ctx.createGain();
  wet.gain.value = mix;
  const input = ctx.createGain();
  const output = ctx.createGain();

  input.connect(dry);
  dry.connect(output);
  input.connect(delay);
  delay.connect(feedbackGain);
  feedbackGain.connect(delay);
  delay.connect(wet);
  wet.connect(output);

  return { input, output, delay, feedbackGain, wet, dry };
}

export function createFilter(ctx, type = 'lowpass', frequency = 1000, q = 1) {
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  return filter;
}

// Sidechain pump effect via gain envelope
export function createSidechainPump(ctx, bpm, intensity = 0.7) {
  const gain = ctx.createGain();
  gain.gain.value = 1;

  function schedulePump(time) {
    const beatDur = 60 / bpm;
    gain.gain.setValueAtTime(1 - intensity, time);
    gain.gain.linearRampToValueAtTime(1, time + beatDur * 0.75);
  }

  return { gain, schedulePump };
}

// Simple limiter using DynamicsCompressor
export function createLimiter(ctx) {
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -3;
  compressor.knee.value = 0;
  compressor.ratio.value = 20;
  compressor.attack.value = 0.001;
  compressor.release.value = 0.05;

  const makeupGain = ctx.createGain();
  makeupGain.gain.value = 1.0;

  compressor.connect(makeupGain);
  return { input: compressor, output: makeupGain };
}
