import React from 'react';

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 40%, #0a1a2e 60%, #0a0a1a 100%)',
    padding: '2rem',
    position: 'relative',
    overflow: 'hidden',
  },
  bgPulse: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
    animation: 'pulse 4s ease-in-out infinite',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
  },
  logo: {
    fontSize: '4rem',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #a78bfa, #f472b6, #fb923c)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.5rem',
    letterSpacing: '-2px',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#94a3b8',
    marginBottom: '2.5rem',
    textAlign: 'center',
    maxWidth: '500px',
    lineHeight: 1.6,
  },
  disclaimer: {
    background: 'rgba(139, 92, 246, 0.08)',
    border: '1px solid rgba(139, 92, 246, 0.2)',
    borderRadius: '12px',
    padding: '1.2rem 1.5rem',
    maxWidth: '520px',
    marginBottom: '2.5rem',
    color: '#a5b4fc',
    fontSize: '0.85rem',
    lineHeight: 1.6,
    textAlign: 'center',
  },
  startBtn: {
    background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
    border: 'none',
    borderRadius: '16px',
    padding: '1.2rem 3.5rem',
    fontSize: '1.3rem',
    fontWeight: '700',
    color: 'white',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 25px rgba(124, 58, 237, 0.4)',
    letterSpacing: '1px',
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    maxWidth: '700px',
    marginTop: '3rem',
    width: '100%',
  },
  feature: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '12px',
    padding: '1.2rem',
    textAlign: 'center',
  },
  featureIcon: {
    fontSize: '1.8rem',
    marginBottom: '0.5rem',
  },
  featureTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: '0.3rem',
  },
  featureDesc: {
    fontSize: '0.75rem',
    color: '#64748b',
    lineHeight: 1.4,
  },
};

export default function Landing({ onStart }) {
  return (
    <div style={styles.container}>
      <div style={styles.bgPulse} />
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
          50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.8; }
        }
      `}</style>

      <h1 style={styles.logo}>VINAHOUSE LAB</h1>
      <p style={styles.subtitle}>
        Generate original vinahouse-inspired tracks with procedural patterns,
        a step sequencer, and a full mixer — all in your browser.
      </p>

      <div style={styles.disclaimer}>
        This tool generates <strong>original music</strong> inspired by the vinahouse genre
        using procedural algorithms. No copyrighted material is used or sampled.
        Please don't upload copyrighted material you don't own.
      </div>

      <button
        style={styles.startBtn}
        onClick={onStart}
        onMouseEnter={e => {
          e.target.style.transform = 'translateY(-2px) scale(1.02)';
          e.target.style.boxShadow = '0 8px 35px rgba(124, 58, 237, 0.5)';
        }}
        onMouseLeave={e => {
          e.target.style.transform = 'none';
          e.target.style.boxShadow = '0 4px 25px rgba(124, 58, 237, 0.4)';
        }}
      >
        START STUDIO
      </button>

      <div style={styles.features}>
        <div style={styles.feature}>
          <div style={styles.featureIcon}>&#127911;</div>
          <div style={styles.featureTitle}>Pattern Generator</div>
          <div style={styles.featureDesc}>Rule-based drum & bass patterns with Markov transitions</div>
        </div>
        <div style={styles.feature}>
          <div style={styles.featureIcon}>&#127929;</div>
          <div style={styles.featureTitle}>Step Sequencer</div>
          <div style={styles.featureDesc}>16-step grid with velocity, probability & MIDI import</div>
        </div>
        <div style={styles.feature}>
          <div style={styles.featureIcon}>&#127898;</div>
          <div style={styles.featureTitle}>Mixer & Export</div>
          <div style={styles.featureDesc}>Volume, pan, effects, WAV/MIDI/JSON export</div>
        </div>
      </div>
    </div>
  );
}
