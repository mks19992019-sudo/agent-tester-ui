import React, { useState } from 'react';
import { Activity, Clock, Layers, FileJson, Copy, Check, ShieldCheck, Database, Zap } from 'lucide-react';

export interface PerformanceMetrics {
  latency: number | null;
  statusCode: number | null;
  payloadSize: number | null; // in bytes
}

export interface PipelineStep {
  name: string;
  description: string;
  status: 'idle' | 'active' | 'success' | 'failed';
}

export interface ApiTransactionLog {
  timestamp: number;
  endpoint: string;
  method: string;
  statusCode: number;
  latency: number;
}

interface PipelineInspectorProps {
  metrics: PerformanceMetrics;
  steps: PipelineStep[];
  rawResponse: any;
  transactions: ApiTransactionLog[];
  clearLogs: () => void;
}

export const PipelineInspector: React.FC<PipelineInspectorProps> = ({
  metrics,
  steps,
  rawResponse,
  transactions,
  clearLogs,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'json' | 'logs'>('pipeline');

  const copyToClipboard = () => {
    if (!rawResponse) return;
    navigator.clipboard.writeText(JSON.stringify(rawResponse, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatSize = (bytes: number | null) => {
    if (bytes === null) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  return (
    <aside style={styles.inspector} className="glass-panel">
      {/* Metrics Card */}
      <div style={styles.metricsContainer} className="glass-panel">
        <div style={styles.metricsHeader}>
          <Zap size={14} style={{ color: 'var(--accent-purple)' }} />
          <span style={styles.metricsTitle}>Performance Metrics</span>
        </div>
        <div style={styles.metricsGrid}>
          <div style={styles.metricItem}>
            <span style={styles.metricLabel}>Latency</span>
            <span style={styles.metricValue}>
              <Clock size={12} style={styles.metricIcon} />
              {metrics.latency !== null ? `${metrics.latency} ms` : '--'}
            </span>
          </div>

          <div style={styles.metricItem}>
            <span style={styles.metricLabel}>Status</span>
            <span
              style={{
                ...styles.metricValue,
                color:
                  metrics.statusCode === 200
                    ? 'var(--status-success)'
                    : metrics.statusCode
                    ? 'var(--status-danger)'
                    : 'var(--text-primary)',
              }}
            >
              <ShieldCheck size={12} style={styles.metricIcon} />
              {metrics.statusCode !== null ? metrics.statusCode : '--'}
            </span>
          </div>

          <div style={styles.metricItem}>
            <span style={styles.metricLabel}>Response Size</span>
            <span style={styles.metricValue}>
              <Database size={12} style={styles.metricIcon} />
              {formatSize(metrics.payloadSize)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div style={styles.tabsRow}>
        <button
          onClick={() => setActiveTab('pipeline')}
          style={{
            ...styles.tabBtn,
            color: activeTab === 'pipeline' ? 'white' : 'var(--text-secondary)',
            borderBottomColor: activeTab === 'pipeline' ? 'var(--accent-purple)' : 'transparent',
          }}
        >
          <Layers size={13} />
          Pipeline
        </button>
        <button
          onClick={() => setActiveTab('json')}
          style={{
            ...styles.tabBtn,
            color: activeTab === 'json' ? 'white' : 'var(--text-secondary)',
            borderBottomColor: activeTab === 'json' ? 'var(--accent-purple)' : 'transparent',
          }}
        >
          <FileJson size={13} />
          JSON Tree
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          style={{
            ...styles.tabBtn,
            color: activeTab === 'logs' ? 'white' : 'var(--text-secondary)',
            borderBottomColor: activeTab === 'logs' ? 'var(--accent-purple)' : 'transparent',
          }}
        >
          <Activity size={13} />
          Logs ({transactions.length})
        </button>
      </div>

      {/* Dynamic Tabs Body */}
      <div style={styles.tabsBody}>
        {activeTab === 'pipeline' && (
          <div style={styles.pipelineTab} className="fade-in">
            <h4 style={styles.tabHeading}>Agent Stepper Visualizer</h4>
            <p style={styles.tabSubText}>Dynamic visualization of LangGraph / Chain orchestration execution nodes.</p>

            <div style={styles.stepperContainer}>
              {steps.map((step, idx) => {
                const isLast = idx === steps.length - 1;
                
                let dotColor = 'var(--text-muted)';
                let glowClass = '';
                let borderStyle = '1px solid var(--border-color)';
                
                if (step.status === 'active') {
                  dotColor = 'var(--accent-purple)';
                  glowClass = 'pulse-purple-glow';
                  borderStyle = '1px dashed var(--accent-purple)';
                } else if (step.status === 'success') {
                  dotColor = 'var(--status-success)';
                  borderStyle = '1px solid var(--status-success)';
                } else if (step.status === 'failed') {
                  dotColor = 'var(--status-danger)';
                  borderStyle = '1px solid var(--status-danger)';
                }

                return (
                  <div key={step.name} style={styles.stepRow}>
                    {/* Stepper Dot & Line */}
                    <div style={styles.stepVisual}>
                      <div
                        style={{ ...styles.stepDot, backgroundColor: dotColor }}
                        className={glowClass}
                      />
                      {!isLast && (
                        <div
                          style={{
                            ...styles.stepLine,
                            borderLeft: borderStyle,
                          }}
                        />
                      )}
                    </div>

                    {/* Stepper Info Card */}
                    <div
                      style={{
                        ...styles.stepCard,
                        borderColor: step.status === 'active' ? 'var(--border-focus)' : 'var(--border-color)',
                        backgroundColor:
                          step.status === 'active'
                            ? 'rgba(139, 92, 246, 0.05)'
                            : step.status === 'success'
                            ? 'rgba(16, 185, 129, 0.02)'
                            : 'transparent',
                      }}
                      className="glass-panel"
                    >
                      <span
                        style={{
                          ...styles.stepName,
                          color:
                            step.status === 'active'
                              ? 'var(--text-purple)'
                              : step.status === 'success'
                              ? 'white'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {step.name}
                      </span>
                      <span style={styles.stepDesc}>{step.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'json' && (
          <div style={styles.jsonTab} className="fade-in">
            <div style={styles.jsonHeader}>
              <span style={styles.tabHeading}>Raw HTTP Response</span>
              {rawResponse && (
                <button onClick={copyToClipboard} style={styles.copyBtn} className="btn-secondary">
                  {copied ? <Check size={12} style={{ color: 'var(--status-success)' }} /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>

            {rawResponse ? (
              <pre style={styles.jsonPre}>
                <code>{JSON.stringify(rawResponse, null, 2)}</code>
              </pre>
            ) : (
              <div style={styles.emptyState}>
                <FileJson size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No responses logged yet</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'logs' && (
          <div style={styles.logsTab} className="fade-in">
            <div style={styles.jsonHeader}>
              <span style={styles.tabHeading}>Transaction Ledger</span>
              {transactions.length > 0 && (
                <button onClick={clearLogs} style={styles.copyBtn} className="btn-secondary">
                  Clear Logs
                </button>
              )}
            </div>

            {transactions.length === 0 ? (
              <div style={styles.emptyState}>
                <Activity size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No transactions recorded</p>
              </div>
            ) : (
              <div style={styles.logsTableWrapper}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.thRow}>
                      <th style={styles.th}>Time</th>
                      <th style={styles.th}>Endpoint</th>
                      <th style={styles.th}>Latency</th>
                      <th style={styles.th}>Code</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx, idx) => (
                      <tr key={idx} style={styles.tr}>
                        <td style={styles.td}>
                          {new Date(tx.timestamp).toLocaleTimeString()}
                        </td>
                        <td style={styles.td} title={tx.endpoint}>
                          {tx.endpoint}
                        </td>
                        <td style={styles.td} className="code-text">
                          {tx.latency} ms
                        </td>
                        <td
                          style={{
                            ...styles.td,
                            color: tx.statusCode === 200 ? 'var(--status-success)' : 'var(--status-danger)',
                          }}
                          className="code-text"
                        >
                          {tx.statusCode}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

const styles: Record<string, React.CSSProperties> = {
  inspector: {
    width: '320px',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid var(--border-color)',
    borderRadius: '0px',
    borderRight: 'none',
    borderTop: 'none',
    borderBottom: 'none',
    backgroundColor: 'var(--bg-secondary)',
    overflow: 'hidden',
  },
  metricsContainer: {
    margin: '1.25rem 1rem 0.5rem 1rem',
    padding: '0.85rem',
    backgroundColor: 'rgba(10, 11, 16, 0.4)',
  },
  metricsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    marginBottom: '0.65rem',
  },
  metricsTitle: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  metricsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  metricItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
    paddingBottom: '0.4rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
  },
  metricLabel: {
    color: 'var(--text-secondary)',
  },
  metricValue: {
    fontWeight: 600,
    color: 'white',
    fontFamily: 'Fira Code, monospace',
    display: 'flex',
    alignItems: 'center',
  },
  metricIcon: {
    marginRight: '4px',
    color: 'var(--text-muted)',
  },
  tabsRow: {
    display: 'flex',
    borderBottom: '1px solid var(--border-color)',
    padding: '0.5rem 0.5rem 0 0.5rem',
    gap: '0.25rem',
  },
  tabBtn: {
    flex: 1,
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    padding: '0.5rem 0',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.35rem',
    transition: 'all 0.15s ease',
  },
  tabsBody: {
    flex: 1,
    overflowY: 'auto',
    padding: '1rem',
  },
  pipelineTab: {
    display: 'flex',
    flexDirection: 'column',
  },
  tabHeading: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'white',
    marginBottom: '0.25rem',
  },
  tabSubText: {
    fontSize: '0.72rem',
    color: 'var(--text-muted)',
    lineHeight: '1.3',
    marginBottom: '1.25rem',
  },
  stepperContainer: {
    display: 'flex',
    flexDirection: 'column',
    paddingLeft: '0.5rem',
  },
  stepRow: {
    display: 'flex',
    gap: '1rem',
    position: 'relative',
  },
  stepVisual: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '12px',
  },
  stepDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    zIndex: 2,
    border: '2px solid var(--bg-secondary)',
  },
  stepLine: {
    width: '0px',
    flex: 1,
    height: '100%',
    minHeight: '40px',
    position: 'absolute',
    left: '5px',
    top: '10px',
    zIndex: 1,
  },
  stepCard: {
    flex: 1,
    padding: '0.5rem 0.75rem',
    marginBottom: '1rem',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
  },
  stepName: {
    fontSize: '0.78rem',
    fontWeight: 600,
  },
  stepDesc: {
    fontSize: '0.68rem',
    color: 'var(--text-muted)',
    lineHeight: '1.3',
  },
  jsonTab: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  jsonHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  copyBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
    fontSize: '0.7rem',
  },
  jsonPre: {
    flex: 1,
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: 'rgba(10, 11, 16, 0.6)',
    border: '1px solid var(--border-color)',
    fontSize: '0.75rem',
    fontFamily: 'Fira Code, monospace',
    color: 'var(--text-secondary)',
    overflowX: 'auto',
    overflowY: 'auto',
    maxHeight: '380px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 1rem',
    textAlign: 'center',
  },
  logsTab: {
    display: 'flex',
    flexDirection: 'column',
  },
  logsTableWrapper: {
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'rgba(10, 11, 16, 0.4)',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.72rem',
    textAlign: 'left',
  },
  thRow: {
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-tertiary)',
  },
  th: {
    padding: '0.5rem',
    fontWeight: 600,
    color: 'var(--text-purple)',
  },
  tr: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
  },
  td: {
    padding: '0.5rem',
    color: 'var(--text-secondary)',
    maxWidth: '100px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
};

// Dynamic stylesheet glow classes for current active steps
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @keyframes purple-pulse-glow {
      0% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.5); }
      70% { box-shadow: 0 0 0 8px rgba(139, 92, 246, 0); }
      100% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0); }
    }
    .pulse-purple-glow {
      animation: purple-pulse-glow 2s infinite;
    }
    .code-text {
      font-family: 'Fira Code', monospace;
    }
  `;
  document.head.appendChild(styleSheet);
}
