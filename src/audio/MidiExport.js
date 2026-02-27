// Minimal MIDI file encoder - no external dependencies

function writeVarLen(value) {
  const bytes = [];
  let v = value;
  bytes.unshift(v & 0x7f);
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function writeInt16(value) {
  return [(value >> 8) & 0xff, value & 0xff];
}

function writeInt32(value) {
  return [
    (value >> 24) & 0xff,
    (value >> 16) & 0xff,
    (value >> 8) & 0xff,
    value & 0xff,
  ];
}

function stringToBytes(str) {
  return Array.from(str).map(c => c.charCodeAt(0));
}

export function exportMidi(tracks, bpm, ticksPerBeat = 480) {
  const stepsPerBeat = 4; // 16th notes, 4 per beat
  const ticksPerStep = ticksPerBeat / stepsPerBeat;

  const midiTracks = [];

  // Track 0: tempo track
  const tempoTrack = [];
  // Tempo meta event
  const microsecondsPerBeat = Math.round(60000000 / bpm);
  tempoTrack.push(
    ...writeVarLen(0), // delta time
    0xff, 0x51, 0x03, // tempo meta event
    (microsecondsPerBeat >> 16) & 0xff,
    (microsecondsPerBeat >> 8) & 0xff,
    microsecondsPerBeat & 0xff
  );
  // End of track
  tempoTrack.push(...writeVarLen(0), 0xff, 0x2f, 0x00);
  midiTracks.push(tempoTrack);

  // Generate MIDI track for each sequencer track
  const trackNames = Object.keys(tracks);
  for (const trackName of trackNames) {
    const pattern = tracks[trackName];
    const trackData = [];

    // Track name meta event
    const nameBytes = stringToBytes(trackName);
    trackData.push(
      ...writeVarLen(0),
      0xff, 0x03, nameBytes.length,
      ...nameBytes
    );

    let lastTick = 0;

    for (let step = 0; step < pattern.length; step++) {
      const stepData = pattern[step];
      if (!stepData) continue;

      const tick = step * ticksPerStep;
      const delta = tick - lastTick;

      if (trackName === 'chords' && stepData.notes) {
        // Chord - multiple notes
        for (let n = 0; n < stepData.notes.length; n++) {
          const noteDelta = n === 0 ? delta : 0;
          const note = Math.max(0, Math.min(127, stepData.notes[n]));
          const vel = Math.round((stepData.velocity || 0.7) * 127);
          trackData.push(...writeVarLen(noteDelta), 0x90, note, vel);
        }
        // Note offs
        const dur = ticksPerStep;
        for (let n = 0; n < stepData.notes.length; n++) {
          const offDelta = n === 0 ? dur : 0;
          const note = Math.max(0, Math.min(127, stepData.notes[n]));
          trackData.push(...writeVarLen(offDelta), 0x80, note, 0);
        }
        lastTick = tick + dur;
      } else if (stepData.note !== undefined) {
        // Single note
        const note = Math.max(0, Math.min(127, stepData.note));
        const vel = Math.round((stepData.velocity || 0.7) * 127);
        trackData.push(...writeVarLen(delta), 0x90, note, vel);
        const dur = ticksPerStep;
        trackData.push(...writeVarLen(dur), 0x80, note, 0);
        lastTick = tick + dur;
      } else if (stepData.velocity !== undefined) {
        // Drum hit (use note 36 for kick, 38 clap, 42 hat, 45 perc)
        const drumMap = { kick: 36, clap: 38, hat: 42, perc: 45, fx: 47 };
        const note = drumMap[trackName] || 36;
        const vel = Math.round(stepData.velocity * 127);
        trackData.push(...writeVarLen(delta), 0x99, note, vel); // channel 10
        const dur = Math.round(ticksPerStep * 0.5);
        trackData.push(...writeVarLen(dur), 0x89, note, 0);
        lastTick = tick + dur;
      }
    }

    // End of track
    trackData.push(...writeVarLen(0), 0xff, 0x2f, 0x00);
    midiTracks.push(trackData);
  }

  // Build MIDI file
  const header = [
    ...stringToBytes('MThd'),
    ...writeInt32(6),
    ...writeInt16(1), // format 1
    ...writeInt16(midiTracks.length),
    ...writeInt16(ticksPerBeat),
  ];

  const trackChunks = midiTracks.flatMap(trackData => [
    ...stringToBytes('MTrk'),
    ...writeInt32(trackData.length),
    ...trackData,
  ]);

  const bytes = new Uint8Array([...header, ...trackChunks]);
  return bytes;
}

export function downloadMidi(tracks, bpm, filename = 'vinahouse-groove.mid') {
  const data = exportMidi(tracks, bpm);
  const blob = new Blob([data], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
