import React, { useState } from 'react';

const TRACK_NAMES = ['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'];
const TRACK_LABELS = {
  kick: 'Kick', clap: 'Clap', hat: 'Hat',
  perc: 'Perc', bass: 'Bass', chords: 'Chrd',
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
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.3rem',
  },
  title: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#fb923c',
  },
  channelStrip: {
    display: 'flex',
    gap: '6px',
    alignItems: 'stretch',
    overflowX: 'auto',
    paddingBottom: '0.3rem',
  },
  channel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    minWidth: '48px',
    flex: '1 1 0',
  },
  channelLabel: {
    fontSize: '0.6rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  fader: {
    writingMode: 'vertical-lr',
    direction: 'rtl',
    width: '24px',
    height: '80px',
    accentColor: '#fb923c',
    cursor: 'pointer',
  },
  panKnob: {
    width: '100%',
    accentColor: '#64748b',
    cursor: 'pointer',
  },
  faderValue: {
    fontSize: '0.55rem',
    color: '#94a3b8',
    fontWeight: '600',
  },
  muteBtn: {
    fontSize: '0.55rem',
    fontWeight: '700',
    border: 'none',
    borderRadius: '3px',
    padding: '2px 6px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  sectionTitle: {
    fontSize: '0.7rem',
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  effectRow: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  effectSelect: {
    background: '#1a1a3a',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '6px',
    padding: '0.3rem 0.4rem',
    color: '#e2e8f0',
    fontSize: '0.75rem',
    cursor: 'pointer',
    outline: 'none',
  },
  effectSlider: {
    width: '80px',
    accentColor: '#fb923c',
    cursor: 'pointer',
  },
  masterSection: {
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '10px',
    padding: '0.8rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  masterRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  exportRow: {
    display: 'flex',
    gap: '0.4rem',
    flexWrap: 'wrap',
  },
  exportBtn: {
    flex: '1 1 0',
    background: 'linear-gradient(135deg, #ea580c, #f97316)',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 0.8rem',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
    minWidth: '90px',
  },
  limiterToggle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    cursor: 'pointer',
  },
  toggle: {
    width: '32px',
    height: '18px',
    borderRadius: '9px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    position: 'relative',
    border: 'none',
  },
  toggleKnob: {
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    background: 'white',
    position: 'absolute',
    top: '2px',
    transition: 'left 0.2s',
  },
};

export default function MixerExport({
  pattern,
  mixerState,
  onMixerChange,
  onExportWav,
  onExportMidi,
  onExportJson,
  isExporting,
}) {
  const [selectedEffect, setSelectedEffect] = useState({ track: 'lead', type: 'reverb' });
  const [effectParams, setEffectParams] = useState({ mix: 0.3 });

  const handleVolumeChange = (track, value) => {
    onMixerChange({
      ...mixerState,
      volumes: { ...mixerState.volumes, [track]: value },
    });
  };

  const handlePanChange = (track, value) => {
    onMixerChange({
      ...mixerState,
      pans: { ...mixerState.pans, [track]: value },
    });
  };

  const toggleMute = (track) => {
    onMixerChange({
      ...mixerState,
      mutes: { ...mixerState.mutes, [track]: !mixerState.mutes[track] },
    });
  };

  const toggleSolo = (track) => {
    onMixerChange({
      ...mixerState,
      solos: { ...mixerState.solos, [track]: !mixerState.solos[track] },
    });
  };

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Mixer / Export</span>
      </div>

      {/* Channel strips */}
      <div style={s.channelStrip}>
        {TRACK_NAMES.map(track => (
          <div key={track} style={s.channel}>
            <span style={{ ...s.channelLabel, color: TRACK_COLORS[track] }}>
              {TRACK_LABELS[track]}
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={mixerState.volumes[track] ?? 0.8}
              onChange={e => handleVolumeChange(track, Number(e.target.value))}
              style={s.fader}
            />
            <span style={s.faderValue}>{Math.round((mixerState.volumes[track] ?? 0.8) * 100)}</span>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={mixerState.pans[track] ?? 0}
              onChange={e => handlePanChange(track, Number(e.target.value))}
              style={s.panKnob}
              title={`Pan: ${(mixerState.pans[track] ?? 0).toFixed(1)}`}
            />
            <div style={{ display: 'flex', gap: '2px' }}>
              <button
                style={{
                  ...s.muteBtn,
                  background: mixerState.mutes[track] ? '#ef4444' : 'rgba(255,255,255,0.08)',
                  color: mixerState.mutes[track] ? 'white' : '#64748b',
                }}
                onClick={() => toggleMute(track)}
              >
                M
              </button>
              <button
                style={{
                  ...s.muteBtn,
                  background: mixerState.solos[track] ? '#eab308' : 'rgba(255,255,255,0.08)',
                  color: mixerState.solos[track] ? '#1a1a2e' : '#64748b',
                }}
                onClick={() => toggleSolo(track)}
              >
                S
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Effects */}
      <div style={s.section}>
        <div style={s.sectionTitle}>Effects</div>
        <div style={s.effectRow}>
          <select
            style={s.effectSelect}
            value={selectedEffect.track}
            onChange={e => setSelectedEffect({ ...selectedEffect, track: e.target.value })}
          >
            {TRACK_NAMES.map(t => (
              <option key={t} value={t}>{TRACK_LABELS[t]}</option>
            ))}
          </select>
          <select
            style={s.effectSelect}
            value={selectedEffect.type}
            onChange={e => setSelectedEffect({ ...selectedEffect, type: e.target.value })}
          >
            <option value="reverb">Reverb</option>
            <option value="delay">Delay</option>
            <option value="filter">Filter</option>
            <option value="sidechain">Sidechain</option>
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>Mix</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={effectParams.mix}
              onChange={e => setEffectParams({ ...effectParams, mix: Number(e.target.value) })}
              style={s.effectSlider}
            />
            <span style={{ fontSize: '0.65rem', color: '#fb923c', fontWeight: '600' }}>
              {Math.round(effectParams.mix * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Master */}
      <div style={s.masterSection}>
        <div style={s.sectionTitle}>Master</div>
        <div style={s.masterRow}>
          <span style={{ fontSize: '0.7rem', color: '#94a3b8', width: '50px' }}>Volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={mixerState.masterVolume ?? 0.8}
            onChange={e => onMixerChange({ ...mixerState, masterVolume: Number(e.target.value) })}
            style={{ flex: 1, accentColor: '#fb923c', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '0.7rem', color: '#fb923c', fontWeight: '600', width: '30px' }}>
            {Math.round((mixerState.masterVolume ?? 0.8) * 100)}
          </span>
        </div>
        <div style={s.limiterToggle} onClick={() => onMixerChange({ ...mixerState, limiter: !mixerState.limiter })}>
          <div style={{
            ...s.toggle,
            background: mixerState.limiter ? '#f97316' : 'rgba(255,255,255,0.1)',
          }}>
            <div style={{
              ...s.toggleKnob,
              left: mixerState.limiter ? '16px' : '2px',
            }} />
          </div>
          <span style={{ fontSize: '0.7rem', color: mixerState.limiter ? '#fb923c' : '#64748b' }}>
            Limiter
          </span>
        </div>
      </div>

      {/* Export buttons */}
      <div style={s.exportRow}>
        <button
          style={{ ...s.exportBtn, opacity: isExporting ? 0.6 : 1 }}
          onClick={onExportWav}
          disabled={isExporting || !pattern}
        >
          {isExporting ? 'Rendering...' : 'Export WAV'}
        </button>
        <button
          style={{ ...s.exportBtn, background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
          onClick={onExportMidi}
          disabled={!pattern}
        >
          Export MIDI
        </button>
        <button
          style={{ ...s.exportBtn, background: 'linear-gradient(135deg, #0891b2, #06b6d4)' }}
          onClick={onExportJson}
          disabled={!pattern}
        >
          Export JSON
        </button>
      </div>
    </div>
  );
}
