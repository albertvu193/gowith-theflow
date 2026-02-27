import React, { useState, useCallback, useRef } from 'react';

const TRACK_NAMES = ['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'];
const TRACK_LABELS = {
  kick: 'Kick', clap: 'Clap/Snr', hat: 'Hi-Hat',
  perc: 'Perc', bass: 'Bass', chords: 'Chords',
  lead: 'Lead', fx: 'FX',
};
const TRACK_COLORS = {
  kick: '#ef4444', clap: '#f97316', hat: '#eab308',
  perc: '#84cc16', bass: '#06b6d4', chords: '#8b5cf6',
  lead: '#ec4899', fx: '#6366f1',
};

const s = {
  panel: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
    padding: '1.2rem',
    overflow: 'auto',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.8rem',
  },
  title: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#f472b6',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  trackRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
  },
  trackLabel: {
    width: '70px',
    minWidth: '70px',
    fontSize: '0.7rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    textAlign: 'right',
    paddingRight: '8px',
  },
  stepContainer: {
    display: 'flex',
    gap: '2px',
    flex: 1,
  },
  step: {
    flex: '1 1 0',
    aspectRatio: '1',
    minWidth: '18px',
    maxWidth: '32px',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.1s',
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  stepNumbers: {
    display: 'flex',
    gap: '2px',
    marginLeft: '73px',
    marginBottom: '4px',
  },
  stepNum: {
    flex: '1 1 0',
    minWidth: '18px',
    maxWidth: '32px',
    textAlign: 'center',
    fontSize: '0.55rem',
    color: '#475569',
    fontWeight: '600',
  },
  velocityBar: {
    width: '80%',
    borderRadius: '2px 2px 0 0',
    transition: 'height 0.1s',
  },
  controls: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  smallBtn: {
    background: 'rgba(244, 114, 182, 0.1)',
    border: '1px solid rgba(244, 114, 182, 0.25)',
    borderRadius: '6px',
    padding: '0.3rem 0.6rem',
    color: '#f472b6',
    fontSize: '0.7rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  dropZone: {
    border: '2px dashed rgba(244, 114, 182, 0.2)',
    borderRadius: '10px',
    padding: '0.8rem',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '0.75rem',
    marginTop: '0.6rem',
    transition: 'all 0.2s',
    cursor: 'pointer',
  },
  activeStep: {
    boxShadow: '0 0 8px rgba(255,255,255,0.3)',
  },
};

function getStepBg(trackName, isActive, isBeat, isPlaying) {
  const color = TRACK_COLORS[trackName];
  if (isActive) return color;
  if (isPlaying) return 'rgba(255,255,255,0.15)';
  if (isBeat) return 'rgba(255,255,255,0.04)';
  return 'rgba(255,255,255,0.02)';
}

export default function Sequencer({ pattern, onPatternChange, currentStep, onImportMidi, onImportLoop }) {
  const [editMode, setEditMode] = useState('toggle'); // toggle, velocity, probability
  const [showVelocity, setShowVelocity] = useState(false);
  const fileInputRef = useRef(null);
  const loopInputRef = useRef(null);

  const toggleStep = useCallback((trackName, stepIndex) => {
    if (!pattern) return;
    const newPattern = JSON.parse(JSON.stringify(pattern));
    const track = newPattern.tracks[trackName];
    const step = track[stepIndex];

    if (step) {
      track[stepIndex] = null;
    } else {
      // For tonal tracks, set default notes
      if (trackName === 'bass') {
        track[stepIndex] = { note: 36, velocity: 0.8 };
      } else if (trackName === 'chords') {
        track[stepIndex] = { notes: [60, 64, 67], velocity: 0.6 };
      } else if (trackName === 'lead') {
        track[stepIndex] = { note: 72, velocity: 0.7 };
      } else if (trackName === 'fx') {
        track[stepIndex] = { type: 'riser', velocity: 0.4 };
      } else {
        track[stepIndex] = { velocity: 0.8, probability: 1 };
      }
    }
    onPatternChange(newPattern);
  }, [pattern, onPatternChange]);

  const adjustVelocity = useCallback((trackName, stepIndex, delta) => {
    if (!pattern) return;
    const newPattern = JSON.parse(JSON.stringify(pattern));
    const step = newPattern.tracks[trackName][stepIndex];
    if (!step) return;
    step.velocity = Math.max(0.1, Math.min(1, (step.velocity || 0.8) + delta));
    onPatternChange(newPattern);
  }, [pattern, onPatternChange]);

  const handleStepClick = useCallback((trackName, stepIndex, e) => {
    if (editMode === 'velocity' && pattern?.tracks[trackName][stepIndex]) {
      adjustVelocity(trackName, stepIndex, e.shiftKey ? -0.1 : 0.1);
    } else {
      toggleStep(trackName, stepIndex);
    }
  }, [editMode, pattern, toggleStep, adjustVelocity]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.name.endsWith('.mid') || file.name.endsWith('.midi')) {
      onImportMidi?.(file);
    } else if (file.name.endsWith('.wav') || file.name.endsWith('.mp3')) {
      onImportLoop?.(file);
    }
  }, [onImportMidi, onImportLoop]);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'rgba(244, 114, 182, 0.5)';
    e.currentTarget.style.background = 'rgba(244, 114, 182, 0.05)';
  };

  const handleDragLeave = (e) => {
    e.currentTarget.style.borderColor = 'rgba(244, 114, 182, 0.2)';
    e.currentTarget.style.background = 'transparent';
  };

  const handleFileInput = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (type === 'midi') onImportMidi?.(file);
    else onImportLoop?.(file);
    e.target.value = '';
  };

  if (!pattern) {
    return (
      <div style={s.panel}>
        <div style={s.header}>
          <span style={s.title}>Sequencer</span>
        </div>
        <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem', fontSize: '0.85rem' }}>
          Generate a groove to start sequencing
        </div>
      </div>
    );
  }

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Sequencer</span>
        <div style={s.controls}>
          <button
            style={{
              ...s.smallBtn,
              ...(showVelocity ? { background: 'rgba(244, 114, 182, 0.25)' } : {}),
            }}
            onClick={() => setShowVelocity(!showVelocity)}
          >
            {showVelocity ? 'Hide Vel' : 'Show Vel'}
          </button>
          <button
            style={{
              ...s.smallBtn,
              ...(editMode === 'velocity' ? { background: 'rgba(244, 114, 182, 0.25)' } : {}),
            }}
            onClick={() => setEditMode(editMode === 'velocity' ? 'toggle' : 'velocity')}
          >
            {editMode === 'velocity' ? 'Edit: Vel' : 'Edit: Toggle'}
          </button>
        </div>
      </div>

      {/* Step numbers */}
      <div style={s.stepNumbers}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} style={{
            ...s.stepNum,
            color: i === currentStep ? '#f472b6' : (i % 4 === 0 ? '#64748b' : '#334155'),
          }}>
            {i + 1}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div style={s.grid}>
        {TRACK_NAMES.map(trackName => (
          <div key={trackName} style={s.trackRow}>
            <div style={{ ...s.trackLabel, color: TRACK_COLORS[trackName] }}>
              {TRACK_LABELS[trackName]}
            </div>
            <div style={s.stepContainer}>
              {Array.from({ length: 16 }, (_, i) => {
                const step = pattern.tracks[trackName][i];
                const isActive = !!step;
                const isBeat = i % 4 === 0;
                const isPlaying = i === currentStep;
                const velocity = step?.velocity || 0;

                return (
                  <div
                    key={i}
                    style={{
                      ...s.step,
                      background: getStepBg(trackName, isActive, isBeat, isPlaying),
                      opacity: isActive ? (0.4 + velocity * 0.6) : 1,
                      border: isPlaying ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                      ...(isPlaying ? s.activeStep : {}),
                    }}
                    onClick={(e) => handleStepClick(trackName, i, e)}
                    title={isActive ? `Vel: ${Math.round(velocity * 100)}%` : 'Click to add'}
                  >
                    {showVelocity && isActive && (
                      <div
                        style={{
                          ...s.velocityBar,
                          height: `${velocity * 100}%`,
                          background: TRACK_COLORS[trackName],
                          opacity: 0.7,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Import zone */}
      <div
        style={s.dropZone}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        Drop MIDI or WAV/MP3 files here, or{' '}
        <span
          style={{ color: '#f472b6', cursor: 'pointer', textDecoration: 'underline' }}
          onClick={() => fileInputRef.current?.click()}
        >
          import MIDI
        </span>
        {' / '}
        <span
          style={{ color: '#f472b6', cursor: 'pointer', textDecoration: 'underline' }}
          onClick={() => loopInputRef.current?.click()}
        >
          import loop
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept=".mid,.midi"
          style={{ display: 'none' }}
          onChange={(e) => handleFileInput(e, 'midi')}
        />
        <input
          ref={loopInputRef}
          type="file"
          accept=".wav,.mp3"
          style={{ display: 'none' }}
          onChange={(e) => handleFileInput(e, 'loop')}
        />
      </div>
    </div>
  );
}
