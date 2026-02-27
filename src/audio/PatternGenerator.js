// Rule-based pattern generation with weighted randomness and Markov transitions

const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
};

const KEY_OFFSETS = {
  C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
  'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
};

function getScaleNotes(key, scale, octave) {
  const root = KEY_OFFSETS[key] + octave * 12;
  return SCALES[scale].map(i => root + i);
}

function weightedChoice(options, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < options.length; i++) {
    r -= weights[i];
    if (r <= 0) return options[i];
  }
  return options[options.length - 1];
}

// Markov chain for 1-bar motif transitions
class MarkovChain {
  constructor(states, transitions) {
    this.states = states;
    this.transitions = transitions; // { stateIndex: [weights for each state] }
    this.current = 0;
  }

  next() {
    const weights = this.transitions[this.current] || this.transitions[0];
    this.current = weightedChoice(
      this.states.map((_, i) => i),
      weights
    );
    return this.states[this.current];
  }

  reset() {
    this.current = 0;
  }
}

// Kick pattern templates (16 steps, 1 = hit, 0 = off)
const KICK_TEMPLATES = {
  fourOnFloor: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  vinahouse1: [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0],
  vinahouse2: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
  hard: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  sparse: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
};

const CLAP_TEMPLATES = {
  standard: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  offbeat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
  syncopated: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
  double: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0],
};

const HAT_TEMPLATES = {
  eighths: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  sixteenths: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  offbeat: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  vinaRoll: [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
  sparse: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
};

const PERC_TEMPLATES = {
  conga: [0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0],
  shaker: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  syncopated: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
  off: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};

// Bass pattern generation
function generateBassPattern(style, energy, key, scale) {
  const scaleNotes = getScaleNotes(key, scale, 2); // octave 2 for bass
  const root = KEY_OFFSETS[key] + 24; // C2 range
  const fifth = scaleNotes[4] !== undefined ? scaleNotes[4] : root + 7;
  const third = scaleNotes[2] !== undefined ? scaleNotes[2] : root + 3;

  const pattern = new Array(16).fill(null);

  if (style === 'offbeat') {
    // Classic vinahouse offbeat bass
    for (let i = 0; i < 16; i += 2) {
      if (i % 4 === 2 || (energy > 5 && i % 4 === 0)) {
        pattern[i] = { note: root, velocity: 0.8 + Math.random() * 0.2 };
      }
    }
    // Add some notes on offbeats
    if (energy > 3) pattern[3] = { note: fifth, velocity: 0.6 };
    if (energy > 6) pattern[7] = { note: third, velocity: 0.6 };
    if (energy > 8) pattern[11] = { note: root + 12, velocity: 0.5 };
  } else if (style === 'rolling') {
    // Rolling 16th note bass
    const noteChoices = [root, root, fifth, third];
    const noteWeights = [4, 3, 2, 1];
    for (let i = 0; i < 16; i++) {
      const prob = 0.3 + (energy / 10) * 0.5;
      if (Math.random() < prob) {
        pattern[i] = {
          note: weightedChoice(noteChoices, noteWeights),
          velocity: (i % 4 === 0) ? 0.9 : 0.5 + Math.random() * 0.3,
        };
      }
    }
  } else {
    // Syncopated
    const template = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    for (let i = 0; i < 16; i++) {
      if (template[i]) {
        const noteIdx = Math.floor(Math.random() * Math.min(3, scaleNotes.length));
        pattern[i] = {
          note: scaleNotes[noteIdx],
          velocity: 0.6 + Math.random() * 0.3,
        };
      }
    }
  }

  return pattern;
}

// Chord pattern generation
function generateChordPattern(key, scale, energy, dropLength) {
  const scaleNotes = getScaleNotes(key, scale, 4); // octave 4
  const pattern = new Array(16).fill(null);

  // Build triads from scale
  const chords = [];
  for (let i = 0; i < 4; i++) {
    const idx = (i * 2) % scaleNotes.length;
    chords.push([
      scaleNotes[idx % scaleNotes.length],
      scaleNotes[(idx + 2) % scaleNotes.length],
      scaleNotes[(idx + 4) % scaleNotes.length],
    ]);
  }

  // Simple chord rhythm
  if (energy < 4) {
    pattern[0] = { notes: chords[0], velocity: 0.6 };
    pattern[8] = { notes: chords[1], velocity: 0.5 };
  } else if (energy < 7) {
    pattern[0] = { notes: chords[0], velocity: 0.7 };
    pattern[4] = { notes: chords[0], velocity: 0.4 };
    pattern[8] = { notes: chords[1], velocity: 0.6 };
    pattern[12] = { notes: chords[1], velocity: 0.4 };
  } else {
    for (let i = 0; i < 16; i += 2) {
      const chordIdx = Math.floor(i / 8) < 1 ? 0 : 1;
      pattern[i] = {
        notes: chords[chordIdx],
        velocity: (i % 4 === 0) ? 0.7 : 0.4,
      };
    }
  }

  return pattern;
}

// Lead pattern generation using Markov chain
function generateLeadPattern(key, scale, energy, style) {
  const scaleNotes = getScaleNotes(key, scale, 5); // octave 5
  const pattern = new Array(16).fill(null);

  // Markov motifs - short melodic fragments
  const motifs = [
    [0, 2, 4, 2],        // ascending/descending
    [4, 3, 2, 0],        // descending
    [0, 0, 2, 4],        // repeated then up
    [4, 4, 2, 0],        // repeated then down
    [0, 2, 0, 4],        // jump
    [2, 4, 5, 4],        // upper range
  ];

  const transitions = {
    0: [1, 3, 2, 1, 2, 1],
    1: [2, 1, 2, 1, 2, 2],
    2: [1, 2, 1, 3, 1, 2],
    3: [2, 1, 3, 1, 2, 1],
    4: [1, 2, 1, 2, 1, 3],
    5: [2, 1, 2, 1, 3, 1],
  };

  const chain = new MarkovChain(motifs, transitions);
  const density = Math.max(2, Math.floor(energy * 1.2));

  // Generate melody using Markov chain
  let motif = chain.next();
  for (let i = 0; i < 16; i++) {
    if (i % 4 === 0) motif = chain.next();
    const motifIdx = i % 4;
    const scaleIdx = motif[motifIdx] % scaleNotes.length;
    const prob = 0.2 + (energy / 10) * 0.6;

    if (Math.random() < prob && i < density * 2) {
      pattern[i] = {
        note: scaleNotes[scaleIdx],
        velocity: (i % 4 === 0) ? 0.8 : 0.5 + Math.random() * 0.3,
      };
    }
  }

  return pattern;
}

// FX pattern
function generateFXPattern(buildups) {
  const pattern = new Array(16).fill(null);
  if (buildups === 'short') {
    pattern[12] = { type: 'riser', velocity: 0.3 };
  } else if (buildups === 'long') {
    pattern[8] = { type: 'riser', velocity: 0.2 };
    pattern[14] = { type: 'impact', velocity: 0.4 };
  }
  return pattern;
}

// Main groove generation function
export function generateGroove(settings) {
  const {
    bpm = 135,
    swing = 0,
    energy = 5,
    bassStyle = 'offbeat',
    leadStyle = 'pluck',
    buildups = 'none',
    dropLength = 16,
    key = 'C',
    scale = 'minor',
  } = settings;

  // Select kick template based on energy
  let kickTemplate;
  if (energy <= 3) kickTemplate = KICK_TEMPLATES.sparse;
  else if (energy <= 5) kickTemplate = KICK_TEMPLATES.fourOnFloor;
  else if (energy <= 7) kickTemplate = KICK_TEMPLATES.vinahouse1;
  else if (energy <= 9) kickTemplate = KICK_TEMPLATES.vinahouse2;
  else kickTemplate = KICK_TEMPLATES.hard;

  // Select clap template
  let clapTemplate;
  if (energy <= 4) clapTemplate = CLAP_TEMPLATES.standard;
  else if (energy <= 6) clapTemplate = CLAP_TEMPLATES.offbeat;
  else clapTemplate = CLAP_TEMPLATES.syncopated;

  // Select hat template
  let hatTemplate;
  if (energy <= 3) hatTemplate = HAT_TEMPLATES.sparse;
  else if (energy <= 5) hatTemplate = HAT_TEMPLATES.eighths;
  else if (energy <= 7) hatTemplate = HAT_TEMPLATES.offbeat;
  else hatTemplate = HAT_TEMPLATES.vinaRoll;

  // Select perc template
  let percTemplate;
  if (energy <= 4) percTemplate = PERC_TEMPLATES.off;
  else if (energy <= 7) percTemplate = PERC_TEMPLATES.conga;
  else percTemplate = PERC_TEMPLATES.syncopated;

  // Add velocity variation
  const addVelocity = (template) =>
    template.map((v, i) => v ? {
      velocity: v * (0.7 + Math.random() * 0.3),
      probability: 1,
    } : null);

  // Add swing to timing (stored as offset in steps)
  const swingAmount = swing / 100;

  return {
    bpm,
    swing: swingAmount,
    tracks: {
      kick: addVelocity(kickTemplate),
      clap: addVelocity(clapTemplate),
      hat: addVelocity(hatTemplate),
      perc: addVelocity(percTemplate),
      bass: generateBassPattern(bassStyle, energy, key, scale),
      chords: generateChordPattern(key, scale, energy, dropLength),
      lead: generateLeadPattern(key, scale, energy, leadStyle),
      fx: generateFXPattern(buildups),
    },
  };
}

// Generate variation of existing pattern
export function generateVariation(pattern, type = 'A') {
  const varied = JSON.parse(JSON.stringify(pattern));
  const tracks = varied.tracks;

  if (type === 'A') {
    // Modify fills and hat patterns
    for (let i = 12; i < 16; i++) {
      if (Math.random() > 0.5) tracks.kick[i] = { velocity: 0.8, probability: 1 };
      if (Math.random() > 0.6) tracks.hat[i] = { velocity: 0.9, probability: 0.8 };
    }
    // Shift some bass notes
    tracks.bass = tracks.bass.map((step, i) => {
      if (step && Math.random() > 0.7) {
        return { ...step, note: step.note + (Math.random() > 0.5 ? 2 : -2) };
      }
      return step;
    });
  } else if (type === 'B') {
    // More dramatic variation - swap hat pattern
    const hatKeys = Object.keys(HAT_TEMPLATES);
    const newHat = HAT_TEMPLATES[hatKeys[Math.floor(Math.random() * hatKeys.length)]];
    tracks.hat = newHat.map(v => v ? { velocity: 0.7 + Math.random() * 0.3, probability: 1 } : null);

    // Change bass rhythm
    tracks.bass = tracks.bass.map((step, i) => {
      if (i % 2 === 0 && !step && Math.random() > 0.6) {
        return { note: tracks.bass.find(s => s)?.note || 36, velocity: 0.5 };
      }
      if (step && Math.random() > 0.5) return null;
      return step;
    });
  } else {
    // C variation - minimal, strip back
    tracks.hat = tracks.hat.map((s, i) => i % 4 === 0 ? s : null);
    tracks.perc = tracks.perc.map(() => null);
    tracks.lead = tracks.lead.map((s, i) => i % 4 === 0 ? s : null);
  }

  return varied;
}

// Auto-arrange into sections
export function generateArrangement(pattern, settings) {
  const { dropLength = 16, buildups = 'short' } = settings;
  const dropBars = dropLength;

  const sections = [
    { name: 'Intro', bars: 8, muteTracks: ['lead', 'fx'], volumeScale: 0.6 },
    { name: 'Build', bars: buildups === 'long' ? 8 : 4, muteTracks: ['kick'], volumeScale: 0.7, isBuild: true },
    { name: 'Drop 1', bars: dropBars, muteTracks: [], volumeScale: 1.0 },
    { name: 'Break', bars: 8, muteTracks: ['kick', 'bass', 'perc'], volumeScale: 0.5 },
    { name: 'Build 2', bars: buildups === 'long' ? 8 : 4, muteTracks: ['kick'], volumeScale: 0.8, isBuild: true },
    { name: 'Drop 2', bars: dropBars, muteTracks: [], volumeScale: 1.0 },
    { name: 'Outro', bars: 8, muteTracks: ['lead', 'chords', 'fx'], volumeScale: 0.5 },
  ];

  return sections;
}

export { SCALES, KEY_OFFSETS, getScaleNotes };
