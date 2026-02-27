import React from 'react';
import { PRESETS } from '../presets.js';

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
    color: '#a78bfa',
  },
  row: {
    display: 'flex',
    gap: '0.6rem',
    flexWrap: 'wrap',
  },
  controlGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    flex: '1 1 120px',
    minWidth: '100px',
  },
  label: {
    fontSize: '0.7rem',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '600',
  },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.4rem 0.6rem',
    color: '#e2e8f0',
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
  },
  select: {
    background: '#1a1a3a',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.4rem 0.5rem',
    color: '#e2e8f0',
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
    cursor: 'pointer',
  },
  slider: {
    width: '100%',
    accentColor: '#a78bfa',
    cursor: 'pointer',
  },
  sliderValue: {
    fontSize: '0.75rem',
    color: '#a78bfa',
    textAlign: 'right',
    fontWeight: '600',
  },
  presetRow: {
    display: 'flex',
    gap: '0.4rem',
    flexWrap: 'wrap',
  },
  presetBtn: {
    background: 'rgba(139, 92, 246, 0.1)',
    border: '1px solid rgba(139, 92, 246, 0.25)',
    borderRadius: '8px',
    padding: '0.35rem 0.7rem',
    color: '#a78bfa',
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  },
  presetBtnActive: {
    background: 'rgba(139, 92, 246, 0.3)',
    border: '1px solid rgba(139, 92, 246, 0.5)',
    color: '#c4b5fd',
  },
  generateBtn: {
    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    border: 'none',
    borderRadius: '10px',
    padding: '0.7rem 1.2rem',
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 2px 15px rgba(124, 58, 237, 0.3)',
    marginTop: '0.3rem',
  },
  presetDesc: {
    fontSize: '0.7rem',
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: '0.1rem',
  },
};

export default function StyleGroove({ settings, onSettingsChange, onGenerate, activePreset, onPresetSelect }) {
  const handleChange = (key, value) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <span style={s.title}>Style & Groove</span>
      </div>

      {/* Presets */}
      <div>
        <div style={s.label}>Vinahouse Presets</div>
        <div style={{ ...s.presetRow, marginTop: '0.3rem' }}>
          {Object.keys(PRESETS).map(name => (
            <button
              key={name}
              style={{
                ...s.presetBtn,
                ...(activePreset === name ? s.presetBtnActive : {}),
              }}
              onClick={() => onPresetSelect(name)}
            >
              {name}
            </button>
          ))}
        </div>
        {activePreset && PRESETS[activePreset] && (
          <div style={s.presetDesc}>{PRESETS[activePreset].description}</div>
        )}
      </div>

      {/* BPM & Swing */}
      <div style={s.row}>
        <div style={s.controlGroup}>
          <div style={s.label}>BPM</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <input
              type="range"
              min="120"
              max="150"
              step="1"
              value={settings.bpm}
              onChange={e => handleChange('bpm', Number(e.target.value))}
              style={s.slider}
            />
            <span style={s.sliderValue}>{settings.bpm}</span>
          </div>
        </div>
        <div style={s.controlGroup}>
          <div style={s.label}>Swing</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <input
              type="range"
              min="0"
              max="60"
              step="1"
              value={settings.swing}
              onChange={e => handleChange('swing', Number(e.target.value))}
              style={s.slider}
            />
            <span style={s.sliderValue}>{settings.swing}%</span>
          </div>
        </div>
        <div style={s.controlGroup}>
          <div style={s.label}>Energy</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={settings.energy}
              onChange={e => handleChange('energy', Number(e.target.value))}
              style={s.slider}
            />
            <span style={s.sliderValue}>{settings.energy}</span>
          </div>
        </div>
      </div>

      {/* Bass & Lead Style */}
      <div style={s.row}>
        <div style={s.controlGroup}>
          <div style={s.label}>Bass Style</div>
          <select
            style={s.select}
            value={settings.bassStyle}
            onChange={e => handleChange('bassStyle', e.target.value)}
          >
            <option value="offbeat">Offbeat</option>
            <option value="rolling">Rolling</option>
            <option value="syncopated">Syncopated</option>
          </select>
        </div>
        <div style={s.controlGroup}>
          <div style={s.label}>Lead Style</div>
          <select
            style={s.select}
            value={settings.leadStyle}
            onChange={e => handleChange('leadStyle', e.target.value)}
          >
            <option value="pluck">Pluck</option>
            <option value="saw">Saw</option>
            <option value="vocal-chop-like">Vocal-chop-like</option>
          </select>
        </div>
        <div style={s.controlGroup}>
          <div style={s.label}>Build-ups</div>
          <select
            style={s.select}
            value={settings.buildups}
            onChange={e => handleChange('buildups', e.target.value)}
          >
            <option value="none">None</option>
            <option value="short">Short</option>
            <option value="long">Long</option>
          </select>
        </div>
      </div>

      {/* Key, Scale, Drop */}
      <div style={s.row}>
        <div style={s.controlGroup}>
          <div style={s.label}>Key</div>
          <select
            style={s.select}
            value={settings.key}
            onChange={e => handleChange('key', e.target.value)}
          >
            {['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].map(k => (
              <option key={k} value={k}>{k}</option>
            ))}
          </select>
        </div>
        <div style={s.controlGroup}>
          <div style={s.label}>Scale</div>
          <select
            style={s.select}
            value={settings.scale}
            onChange={e => handleChange('scale', e.target.value)}
          >
            <option value="minor">Minor</option>
            <option value="major">Major</option>
            <option value="phrygian">Phrygian</option>
          </select>
        </div>
        <div style={s.controlGroup}>
          <div style={s.label}>Drop Length</div>
          <select
            style={s.select}
            value={settings.dropLength}
            onChange={e => handleChange('dropLength', Number(e.target.value))}
          >
            <option value={8}>8 bars</option>
            <option value={16}>16 bars</option>
            <option value={32}>32 bars</option>
          </select>
        </div>
      </div>

      <button
        style={s.generateBtn}
        onClick={onGenerate}
        onMouseEnter={e => {
          e.target.style.transform = 'translateY(-1px)';
          e.target.style.boxShadow = '0 4px 20px rgba(124, 58, 237, 0.4)';
        }}
        onMouseLeave={e => {
          e.target.style.transform = 'none';
          e.target.style.boxShadow = '0 2px 15px rgba(124, 58, 237, 0.3)';
        }}
      >
        Generate Groove
      </button>
    </div>
  );
}
