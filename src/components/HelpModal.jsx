import React from 'react';

const s = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '1rem',
  },
  modal: {
    background: '#15152e',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '20px',
    padding: '2rem',
    maxWidth: '700px',
    width: '100%',
    maxHeight: '80vh',
    overflow: 'auto',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'rgba(255,255,255,0.08)',
    border: 'none',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    color: '#94a3b8',
    fontSize: '1.1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #a78bfa, #f472b6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '1.5rem',
  },
  section: {
    marginBottom: '1.2rem',
  },
  sectionTitle: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#a78bfa',
    marginBottom: '0.5rem',
  },
  text: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    lineHeight: 1.7,
  },
  list: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    lineHeight: 1.8,
    paddingLeft: '1.2rem',
  },
  highlight: {
    color: '#c4b5fd',
    fontWeight: '600',
  },
  knobGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '0.8rem',
    marginTop: '0.5rem',
  },
  knobCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '10px',
    padding: '0.8rem',
  },
  knobName: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: '#e2e8f0',
    marginBottom: '0.3rem',
  },
  knobDesc: {
    fontSize: '0.75rem',
    color: '#64748b',
    lineHeight: 1.5,
  },
};

export default function HelpModal({ onClose }) {
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <button style={s.closeBtn} onClick={onClose}>&times;</button>

        <div style={s.title}>Vinahouse Lab Guide</div>

        <div style={s.section}>
          <div style={s.sectionTitle}>What is Vinahouse?</div>
          <p style={s.text}>
            Vinahouse is a high-energy electronic dance music genre originating from Vietnam,
            characterized by driving 4-on-the-floor kicks at 130-150 BPM, prominent offbeat
            bass lines, energetic hi-hat rolls, and catchy melodic leads. Typical song structure
            follows: <span style={s.highlight}>Intro &rarr; Build &rarr; Drop &rarr; Break &rarr; Drop &rarr; Outro</span>.
          </p>
        </div>

        <div style={s.section}>
          <div style={s.sectionTitle}>Typical Song Structure</div>
          <ul style={s.list}>
            <li><span style={s.highlight}>Intro (8-16 bars)</span> &mdash; Stripped-back groove, hi-hats and light percussion</li>
            <li><span style={s.highlight}>Build (4-8 bars)</span> &mdash; Rising energy, snare rolls, riser FX, filter sweeps</li>
            <li><span style={s.highlight}>Drop (16-32 bars)</span> &mdash; Full energy with all elements: kick, bass, leads, chords</li>
            <li><span style={s.highlight}>Break (8 bars)</span> &mdash; Pull back kick and bass, let melody breathe</li>
            <li><span style={s.highlight}>Drop 2 (16-32 bars)</span> &mdash; Return with variation or increased intensity</li>
            <li><span style={s.highlight}>Outro (8-16 bars)</span> &mdash; Gradually strip elements for smooth mixing</li>
          </ul>
        </div>

        <div style={s.section}>
          <div style={s.sectionTitle}>How Each Knob Affects the Groove</div>
          <div style={s.knobGrid}>
            <div style={s.knobCard}>
              <div style={s.knobName}>BPM (120-150)</div>
              <div style={s.knobDesc}>
                Controls tempo. Classic vinahouse sits around 130-138. Higher BPM = more intense energy.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Swing (0-60%)</div>
              <div style={s.knobDesc}>
                Adds shuffle to hi-hats and percussion. Higher swing creates a looser, bouncier feel.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Energy (1-10)</div>
              <div style={s.knobDesc}>
                Controls pattern complexity and density. Low = minimal; high = busy patterns with more hits.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Bass Style</div>
              <div style={s.knobDesc}>
                Offbeat: classic vinahouse bounce. Rolling: continuous 16th note runs. Syncopated: complex rhythmic patterns.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Lead Style</div>
              <div style={s.knobDesc}>
                Pluck: short, punchy notes. Saw: thick detuned lead. Vocal-chop-like: formant-filtered synth resembling vocal textures.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Key & Scale</div>
              <div style={s.knobDesc}>
                Sets the musical key and scale. Minor is most common. Phrygian adds a darker, Eastern flavor.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Drop Length</div>
              <div style={s.knobDesc}>
                Duration of the main drop section: 8, 16, or 32 bars. Longer drops build more groove momentum.
              </div>
            </div>
            <div style={s.knobCard}>
              <div style={s.knobName}>Build-ups</div>
              <div style={s.knobDesc}>
                FX transitions before drops. None for sudden drops, short for quick builds, long for dramatic tension.
              </div>
            </div>
          </div>
        </div>

        <div style={s.section}>
          <div style={s.sectionTitle}>Quick Start</div>
          <ol style={s.list}>
            <li>Pick a preset or dial in your own settings in <span style={s.highlight}>Style & Groove</span></li>
            <li>Click <span style={s.highlight}>Generate Groove</span> to create patterns</li>
            <li>Fine-tune in the <span style={s.highlight}>Sequencer</span> &mdash; click steps to toggle, use velocity mode to adjust dynamics</li>
            <li>Use <span style={s.highlight}>Variation</span> buttons for automatic A/B/C alternatives</li>
            <li>Adjust mix levels and effects in <span style={s.highlight}>Mixer</span></li>
            <li>Hit <span style={s.highlight}>Arrange</span> to auto-structure your track</li>
            <li>Export as WAV, MIDI, or project JSON</li>
          </ol>
        </div>

        <div style={s.section}>
          <div style={s.sectionTitle}>Tips</div>
          <ul style={s.list}>
            <li>All sounds are <strong>procedurally generated</strong> &mdash; no copyrighted samples are used</li>
            <li>Import your own loops (WAV/MP3) for custom textures &mdash; they stay in your browser session only</li>
            <li>Use the sidechain effect on pads/chords to get that classic pumping feel</li>
            <li>The Phrygian scale adds a distinctive Middle Eastern / Vietnamese flavor</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
