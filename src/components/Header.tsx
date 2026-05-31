import React, { useState } from 'react';
import { Settings, Play, Wifi, RefreshCw } from 'lucide-react';

interface HeaderProps {
  backendUrl: string;
  setBackendUrl: (url: string) => void;
  healthStatus: 'connected' | 'latency' | 'offline' | 'unknown';
  pingMs: number | null;
  checkHealth: () => void;
  healthChecking: boolean;
  healthPath: string;
  setHealthPath: (path: string) => void;
  agentPath: string;
  setAgentPath: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  backendUrl,
  setBackendUrl,
  healthStatus,
  pingMs,
  checkHealth,
  healthChecking,
  healthPath,
  setHealthPath,
  agentPath,
  setAgentPath,
}) => {
  const [showSettings, setShowSettings] = useState(false);

  const presets = [
    'http://localhost:8000',
    'http://localhost:5000',
    'http://127.0.0.1:8000',
  ];

  const getStatusDetails = () => {
    switch (healthStatus) {
      case 'connected':
        return { label: 'Online', color: 'var(--status-success)', class: 'pulse-success' };
      case 'latency':
        return { label: 'Slow Ping', color: 'var(--status-warning)', class: 'pulse-warning' };
      case 'offline':
        return { label: 'Offline', color: 'var(--status-danger)', class: 'pulse-danger' };
      default:
        return { label: 'Checking...', color: 'var(--text-muted)', class: '' };
    }
  };

  const status = getStatusDetails();

  return (
    <header style={styles.header} className="glass-panel">
      {/* Brand Logo & Name */}
      <div style={styles.brandGroup}>
        <div style={styles.logoBadge}>
          <Wifi size={18} color="white" />
        </div>
        <div style={styles.brandTextGroup}>
          <h1 style={styles.brandTitle}>AetherAgent</h1>
          <span style={styles.brandSubtitle}>FastAPI Testing Console</span>
        </div>
      </div>

      {/* URL Configuration & Presets */}
      <div style={styles.configContainer}>
        <div style={styles.inputWrapper}>
          <span style={styles.inputPrefix}>HOST</span>
          <input
            type="text"
            value={backendUrl}
            onChange={(e) => setBackendUrl(e.target.value)}
            style={styles.urlInput}
            placeholder="http://localhost:8000"
            className="interactive-glow"
          />
          <button
            onClick={checkHealth}
            disabled={healthChecking}
            style={styles.testBtn}
            className="btn-primary"
            title="Check connection health"
          >
            {healthChecking ? (
              <RefreshCw size={14} className="spin-animation" />
            ) : (
              <Play size={12} fill="white" />
            )}
          </button>
        </div>

        <div style={styles.presets}>
          {presets.map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setBackendUrl(preset);
                setTimeout(checkHealth, 50);
              }}
              style={{
                ...styles.presetBadge,
                borderColor: backendUrl === preset ? 'var(--accent-purple)' : 'var(--border-color)',
                color: backendUrl === preset ? 'white' : 'var(--text-secondary)',
              }}
            >
              {preset.replace('http://', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Real-time Health Statistics */}
      <div style={styles.rightContainer}>
        <div style={styles.statusPanel} className="glass-panel">
          <div
            style={{ ...styles.statusIndicator, backgroundColor: status.color }}
            className={status.class}
          />
          <div style={styles.statusMetrics}>
            <span style={styles.statusLabel}>{status.label}</span>
            {pingMs !== null && healthStatus !== 'offline' && (
              <span style={styles.latencyLabel}>{pingMs}ms latency</span>
            )}
          </div>
        </div>

        <button
          onClick={() => setShowSettings(!showSettings)}
          style={{
            ...styles.settingsBtn,
            backgroundColor: showSettings ? 'rgba(139, 92, 246, 0.15)' : 'var(--bg-tertiary)',
            borderColor: showSettings ? 'var(--accent-purple)' : 'var(--border-color)',
          }}
          className="btn-secondary"
        >
          <Settings size={18} style={{ color: showSettings ? 'var(--accent-purple)' : 'var(--text-secondary)' }} />
        </button>
      </div>

      {/* Advanced Overlay Modal */}
      {showSettings && (
        <div style={styles.settingsModal} className="glass-panel fade-in">
          <h3 style={styles.modalTitle}>Advanced Endpoint Paths</h3>
          <p style={styles.modalText}>Configure API paths if your FastAPI schema deviates from defaults.</p>
          
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Health Check Endpoint</label>
            <input
              type="text"
              value={healthPath}
              onChange={(e) => setHealthPath(e.target.value)}
              style={styles.modalInput}
              placeholder="/"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Agent Stream / Chat Endpoint</label>
            <input
              type="text"
              value={agentPath}
              onChange={(e) => setAgentPath(e.target.value)}
              style={styles.modalInput}
              placeholder="/chat"
            />
          </div>

          <div style={styles.modalFooter}>
            <button
              onClick={() => setShowSettings(false)}
              style={styles.closeBtn}
              className="btn-primary"
            >
              Apply Settings
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 2rem',
    height: '4.5rem',
    borderRadius: '0px',
    borderBottom: '1px solid var(--border-color)',
    borderLeft: 'none',
    borderRight: 'none',
    borderTop: 'none',
    backgroundColor: 'rgba(17, 19, 28, 0.85)',
    zIndex: 100,
    position: 'relative',
  },
  brandGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  logoBadge: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-indigo) 100%)',
    boxShadow: 'var(--glow-shadow)',
  },
  brandTextGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  brandTitle: {
    fontSize: '1.25rem',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #ffffff 0%, #a78bfa 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    lineHeight: '1.1',
  },
  brandSubtitle: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  configContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    flex: 1,
    maxWidth: '650px',
    margin: '0 2rem',
  },
  inputWrapper: {
    display: 'flex',
    alignItems: 'stretch',
    borderRadius: '10px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    overflow: 'hidden',
    flex: 1,
  },
  inputPrefix: {
    display: 'flex',
    alignItems: 'center',
    padding: '0 0.75rem',
    backgroundColor: 'var(--bg-tertiary)',
    fontSize: '0.65rem',
    color: 'var(--text-muted)',
    fontWeight: 700,
    borderRight: '1px solid var(--border-color)',
  },
  urlInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    padding: '0 0.85rem',
    fontSize: '0.875rem',
    fontFamily: 'Fira Code, monospace',
  },
  testBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 1rem',
    borderRadius: '0px',
  },
  presets: {
    display: 'flex',
    gap: '0.5rem',
  },
  presetBadge: {
    padding: '0.25rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-tertiary)',
    fontSize: '0.7rem',
    fontFamily: 'Fira Code, monospace',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  rightContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  statusPanel: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.4rem 0.85rem',
    gap: '0.6rem',
    backgroundColor: 'rgba(10, 11, 16, 0.5)',
    borderRadius: '8px',
  },
  statusIndicator: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  statusMetrics: {
    display: 'flex',
    flexDirection: 'column',
  },
  statusLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    lineHeight: '1.2',
  },
  latencyLabel: {
    fontSize: '0.65rem',
    color: 'var(--text-muted)',
    fontFamily: 'Fira Code, monospace',
  },
  settingsBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '34px',
    height: '34px',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  settingsModal: {
    position: 'absolute',
    top: '5rem',
    right: '2rem',
    width: '320px',
    padding: '1.25rem',
    backgroundColor: 'var(--bg-glass-active)',
    border: '1px solid rgba(139, 92, 246, 0.25)',
    zIndex: 200,
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  modalTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: 'white',
  },
  modalText: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  formLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-purple)',
    fontWeight: 600,
    textTransform: 'uppercase',
  },
  modalInput: {
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'white',
    fontSize: '0.825rem',
    outline: 'none',
    fontFamily: 'Fira Code, monospace',
    width: '100%',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: '0.25rem',
  },
  closeBtn: {
    padding: '0.45rem 1rem',
    borderRadius: '8px',
    fontSize: '0.8rem',
  },
};

// Injection of rotation animations
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .spin-animation {
      animation: spin 1s linear infinite;
    }
  `;
  document.head.appendChild(styleSheet);
}
