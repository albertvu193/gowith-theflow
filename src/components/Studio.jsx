import React, { useState, useCallback, useEffect, useRef } from 'react';
import StyleGroove from './StyleGroove.jsx';
import Sequencer from './Sequencer.jsx';
import MixerExport from './MixerExport.jsx';
import HelpModal from './HelpModal.jsx';
import { generateGroove, generateVariation, generateArrangement } from '../audio/PatternGenerator.js';
import { getEngine } from '../audio/AudioEngine.js';
import { downloadMidi } from '../audio/MidiExport.js';
import { PRESETS, DEFAULT_SETTINGS } from '../presets.js';

const s = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #0a0a1a 0%, #0f0f2a 100%)',
    display: 'flex',
    flexDirection: 'column',
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.6rem 1.2rem',
    background: 'rgba(0,0,0,0.3)',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  logo: {
    fontSize: '1.1rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #a78bfa, #f472b6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  },
  transportControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  transportBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.4rem 0.8rem',
    color: '#e2e8f0',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '0.3rem',
  },
  playBtn: {
    background: 'linear-gradient(135deg, #059669, #10b981)',
    border: 'none',
    borderRadius: '8px',
    padding: '0.4rem 1rem',
    color: 'white',
    fontSize: '0.85rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  stopBtn: {
    background: 'linear-gradient(135deg, #dc2626, #ef4444)',
    border: 'none',
    borderRadius: '8px',
    padding: '0.4rem 1rem',
    color: 'white',
    fontSize: '0.85rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  bpmDisplay: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: '#a78bfa',
    background: 'rgba(139, 92, 246, 0.1)',
    padding: '0.3rem 0.6rem',
    borderRadius: '6px',
    minWidth: '60px',
    textAlign: 'center',
  },
  actionBtns: {
    display: 'flex',
    gap: '0.3rem',
    flexWrap: 'wrap',
  },
  actionBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.35rem 0.65rem',
    color: '#94a3b8',
    fontSize: '0.75rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  main: {
    flex: 1,
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '0.8rem',
    padding: '0.8rem',
    overflow: 'auto',
  },
  onboardingTip: {
    background: 'rgba(139, 92, 246, 0.08)',
    border: '1px solid rgba(139, 92, 246, 0.15)',
    borderRadius: '10px',
    padding: '0.8rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
  },
  tipText: {
    fontSize: '0.8rem',
    color: '#a5b4fc',
    lineHeight: 1.5,
  },
  tipDismiss: {
    background: 'none',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: '0.2rem',
    flexShrink: 0,
  },
  arrangementBar: {
    display: 'flex',
    gap: '3px',
    padding: '0.5rem 0',
    overflowX: 'auto',
  },
  arrangementSection: {
    borderRadius: '6px',
    padding: '0.3rem 0.6rem',
    fontSize: '0.65rem',
    fontWeight: '700',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};

const SECTION_COLORS = {
  'Intro': '#6366f1',
  'Build': '#f59e0b',
  'Build 2': '#f59e0b',
  'Drop 1': '#ef4444',
  'Drop 2': '#ef4444',
  'Break': '#06b6d4',
  'Outro': '#8b5cf6',
};

export default function Studio({ onBack }) {
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS });
  const [activePreset, setActivePreset] = useState(null);
  const [pattern, setPattern] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [showHelp, setShowHelp] = useState(false);
  const [showTip, setShowTip] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [arrangement, setArrangement] = useState(null);
  const [activeSection, setActiveSection] = useState(null);

  const [mixerState, setMixerState] = useState({
    volumes: Object.fromEntries(['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'].map(t => [t, 0.8])),
    pans: Object.fromEntries(['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'].map(t => [t, 0])),
    mutes: Object.fromEntries(['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'].map(t => [t, false])),
    solos: Object.fromEntries(['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx'].map(t => [t, false])),
    masterVolume: 0.8,
    limiter: true,
  });

  const engineRef = useRef(null);
  const stepCallbackRef = useRef(null);

  // Init engine
  useEffect(() => {
    const engine = getEngine();
    engineRef.current = engine;

    stepCallbackRef.current = (step) => {
      setCurrentStep(step);
    };
    engine.onStepCallback = stepCallbackRef.current;

    return () => {
      engine.stop();
      engine.onStepCallback = null;
    };
  }, []);

  // Sync mixer state to engine
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    for (const track of ['kick', 'clap', 'hat', 'perc', 'bass', 'chords', 'lead', 'fx']) {
      engine.setTrackVolume(track, mixerState.volumes[track] ?? 0.8);
      engine.setTrackPan(track, mixerState.pans[track] ?? 0);
      engine.setTrackMute(track, mixerState.mutes[track] ?? false);
      engine.setTrackSolo(track, mixerState.solos[track] ?? false);
    }
    engine.setMasterVolume(mixerState.masterVolume ?? 0.8);
    engine.toggleLimiter(mixerState.limiter ?? true);
  }, [mixerState]);

  // Sync pattern to engine
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !pattern) return;
    engine.setPattern(pattern);
    engine.setLeadStyle(settings.leadStyle);
  }, [pattern, settings.leadStyle]);

  const handlePresetSelect = useCallback((name) => {
    setActivePreset(name);
    const preset = PRESETS[name];
    if (preset) {
      const { description, ...presetSettings } = preset;
      setSettings({ ...DEFAULT_SETTINGS, ...presetSettings });
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine.ctx) await engine.init();
    const groove = generateGroove(settings);
    setPattern(groove);
    engine.setBPM(settings.bpm);
  }, [settings]);

  const handlePlay = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;

    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
      setCurrentStep(-1);
    } else {
      if (!pattern) {
        // Auto-generate with demo preset
        handlePresetSelect('Classic 2016');
        const preset = PRESETS['Classic 2016'];
        const groove = generateGroove({ ...DEFAULT_SETTINGS, ...preset });
        setPattern(groove);
        engine.setPattern(groove);
        engine.setBPM(preset.bpm);
      }
      await engine.play();
      setIsPlaying(true);
    }
  }, [isPlaying, pattern, handlePresetSelect]);

  const handleStop = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.stop();
    setIsPlaying(false);
    setCurrentStep(-1);
  }, []);

  const handleVariation = useCallback((type) => {
    if (!pattern) return;
    const varied = generateVariation(pattern, type);
    setPattern(varied);
  }, [pattern]);

  const handleArrange = useCallback(() => {
    if (!pattern) return;
    const sections = generateArrangement(pattern, settings);
    setArrangement(sections);
  }, [pattern, settings]);

  const handleExportWav = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine || !pattern) return;
    setIsExporting(true);
    try {
      const buffer = await engine.renderOffline(4);
      const blob = engine.audioBufferToWav(buffer);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'vinahouse-groove.wav';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('WAV export failed:', err);
    }
    setIsExporting(false);
  }, [pattern]);

  const handleExportMidi = useCallback(() => {
    if (!pattern) return;
    downloadMidi(pattern.tracks, pattern.bpm);
  }, [pattern]);

  const handleExportJson = useCallback(() => {
    if (!pattern) return;
    const project = {
      version: '1.0',
      settings,
      pattern,
      mixer: mixerState,
      arrangement,
    };
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vinahouse-project.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [pattern, settings, mixerState, arrangement]);

  const handleImportLoop = useCallback(async (file) => {
    const engine = engineRef.current;
    if (!engine) return;
    try {
      const buffer = await file.arrayBuffer();
      const loopData = await engine.loadUserLoop(file.name, buffer);
      console.log('Loop loaded:', file.name, loopData);
    } catch (err) {
      console.error('Failed to load loop:', err);
    }
  }, []);

  return (
    <div style={s.container}>
      {/* Top bar */}
      <div style={s.topBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <span style={s.logo} onClick={onBack}>VINAHOUSE LAB</span>
          <div style={s.bpmDisplay}>{settings.bpm} BPM</div>
        </div>

        <div style={s.transportControls}>
          {isPlaying ? (
            <button style={s.stopBtn} onClick={handleStop}>
              &#9632; Stop
            </button>
          ) : (
            <button style={s.playBtn} onClick={handlePlay}>
              &#9654; Play
            </button>
          )}
        </div>

        <div style={s.actionBtns}>
          <button
            style={s.actionBtn}
            onClick={() => handleVariation('A')}
            title="Create variation A"
          >
            Var A
          </button>
          <button
            style={s.actionBtn}
            onClick={() => handleVariation('B')}
            title="Create variation B"
          >
            Var B
          </button>
          <button
            style={s.actionBtn}
            onClick={() => handleVariation('C')}
            title="Create variation C (minimal)"
          >
            Var C
          </button>
          <button
            style={{ ...s.actionBtn, color: '#f59e0b', borderColor: 'rgba(245, 158, 11, 0.2)' }}
            onClick={handleArrange}
            title="Auto-arrange into song structure"
          >
            Arrange
          </button>
          <button
            style={{ ...s.actionBtn, color: '#a78bfa', borderColor: 'rgba(167, 139, 250, 0.2)' }}
            onClick={() => setShowHelp(true)}
          >
            Help
          </button>
        </div>
      </div>

      {/* Arrangement bar */}
      {arrangement && (
        <div style={{ padding: '0 1.2rem' }}>
          <div style={s.arrangementBar}>
            {arrangement.map((section, i) => (
              <div
                key={i}
                style={{
                  ...s.arrangementSection,
                  background: `${SECTION_COLORS[section.name] || '#6366f1'}22`,
                  border: `1px solid ${SECTION_COLORS[section.name] || '#6366f1'}44`,
                  color: SECTION_COLORS[section.name] || '#6366f1',
                  flex: section.bars,
                  opacity: activeSection === i ? 1 : 0.7,
                }}
                onClick={() => setActiveSection(i)}
              >
                {section.name} ({section.bars}b)
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main content */}
      <div style={s.main}>
        {/* Onboarding tip */}
        {showTip && (
          <div style={s.onboardingTip}>
            <div style={s.tipText}>
              <strong>Welcome!</strong> Pick a preset or adjust the controls, then click <strong>Generate Groove</strong> to
              create patterns. Press <strong>Play</strong> to hear your creation. Click <strong>Help</strong> for
              a full guide on vinahouse music structure.
            </div>
            <button style={s.tipDismiss} onClick={() => setShowTip(false)}>&times;</button>
          </div>
        )}

        {/* 3 panels */}
        <StyleGroove
          settings={settings}
          onSettingsChange={setSettings}
          onGenerate={handleGenerate}
          activePreset={activePreset}
          onPresetSelect={handlePresetSelect}
        />
        <Sequencer
          pattern={pattern}
          onPatternChange={setPattern}
          currentStep={isPlaying ? currentStep : -1}
          onImportLoop={handleImportLoop}
        />
        <MixerExport
          pattern={pattern}
          mixerState={mixerState}
          onMixerChange={setMixerState}
          onExportWav={handleExportWav}
          onExportMidi={handleExportMidi}
          onExportJson={handleExportJson}
          isExporting={isExporting}
        />
      </div>

      {/* Help modal */}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </div>
  );
}
