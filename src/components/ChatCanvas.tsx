import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Trash2, Code, HelpCircle, AlertCircle } from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: number;
  payload?: any; // Stores raw backend response log
}

interface ChatCanvasProps {
  messages: ChatMessage[];
  sendMessage: (text: string) => void;
  clearMessages: () => void;
  sending: boolean;
  activeThreadId: string | null;
  payloadTemplate: string;
  setPayloadTemplate: (template: string) => void;
}

export const ChatCanvas: React.FC<ChatCanvasProps> = ({
  messages,
  sendMessage,
  clearMessages,
  sending,
  activeThreadId,
  payloadTemplate,
  setPayloadTemplate,
}) => {
  const [inputText, setInputText] = useState('');
  const [showPayloadEditor, setShowPayloadEditor] = useState(false);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [expandedPayloads, setExpandedPayloads] = useState<Record<string, boolean>>({});
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || sending || !activeThreadId) return;
    sendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  const handleTemplateChange = (val: string) => {
    setPayloadTemplate(val);
    try {
      JSON.parse(val);
      // Validate that it contains template keys
      if (!val.includes('{{message}}')) {
        setTemplateError("Warning: Template does not contain '{{message}}'. Agent won't receive input!");
      } else {
        setTemplateError(null);
      }
    } catch (err: any) {
      setTemplateError(`Invalid JSON: ${err.message}`);
    }
  };

  const togglePayload = (id: string) => {
    setExpandedPayloads(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <section style={styles.container}>
      {/* Top Controller Bar */}
      <div style={styles.topBar} className="glass-panel">
        <div style={styles.leftMeta}>
          <Terminal size={15} style={{ color: 'var(--accent-purple)' }} />
          <span style={styles.metaTitle}>Chat Tester Workspace</span>
          {activeThreadId ? (
            <div style={styles.threadBadge}>
              ID: <span style={styles.threadBadgeVal}>{activeThreadId}</span>
            </div>
          ) : (
            <div style={styles.noThreadBadge}>
              <AlertCircle size={12} /> Select or create a thread
            </div>
          )}
        </div>

        <div style={styles.topActions}>
          <button
            onClick={() => setShowPayloadEditor(!showPayloadEditor)}
            style={{
              ...styles.metaBtn,
              borderColor: showPayloadEditor ? 'var(--accent-purple)' : 'var(--border-color)',
              color: showPayloadEditor ? 'white' : 'var(--text-secondary)',
              backgroundColor: showPayloadEditor ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
            }}
            className="btn-secondary"
            title="Edit JSON Request Body Template"
          >
            <Code size={14} /> Request Schema
          </button>
          <button
            onClick={clearMessages}
            disabled={messages.length === 0}
            style={styles.metaBtn}
            className="btn-secondary"
            title="Clear conversation"
          >
            <Trash2 size={14} /> Clear Chat
          </button>
        </div>
      </div>

      {/* Workspace Area: Chat & Drawer */}
      <div style={styles.workspaceBody}>
        {/* Dynamic Request Template Drawer */}
        {showPayloadEditor && (
          <div style={styles.payloadDrawer} className="glass-panel fade-in">
            <div style={styles.drawerHeader}>
              <h3 style={styles.drawerTitle}>JSON Request Template</h3>
              <p style={styles.drawerSub}>Edit raw HTTP POST JSON payload body template.</p>
            </div>
            
            <textarea
              value={payloadTemplate}
              onChange={(e) => handleTemplateChange(e.target.value)}
              style={{
                ...styles.drawerTextArea,
                borderColor: templateError ? 'var(--status-danger)' : 'var(--border-color)',
              }}
            />

            {templateError ? (
              <div style={styles.errorBanner}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                <span>{templateError}</span>
              </div>
            ) : (
              <div style={styles.tipBanner}>
                <HelpCircle size={14} style={{ flexShrink: 0 }} />
                <span>Values <code>{"{{message}}"}</code> and <code>{"{{thread_id}}"}</code> are replaced dynamically.</span>
              </div>
            )}
          </div>
        )}

        {/* Message Canvas */}
        <div style={styles.messageScroll}>
          {messages.length === 0 ? (
            <div style={styles.welcomeContainer}>
              <div style={styles.welcomeIconGroup}>
                <Terminal size={32} style={{ color: 'var(--accent-purple)' }} />
              </div>
              <h2 style={styles.welcomeTitle}>FastAPI Agent Playground</h2>
              <p style={styles.welcomeText}>
                Connect your Agent pipeline by configuring your host URL at the top, select or generate a Thread ID in the sidebar, and initiate conversation.
              </p>
              <div style={styles.welcomeGuide} className="glass-panel">
                <h4 style={styles.guideTitle}>Quick Debugging Guide</h4>
                <ul style={styles.guideList}>
                  <li>Modify request shapes in <strong>Request Schema</strong> if your FastAPI expects specific arguments.</li>
                  <li>Toggle the <strong>JSON code icon</strong> on agent messages to inspect exact API response payloads.</li>
                  <li>Check the **Pipeline Inspector** on the right to visualize your agent nodes.</li>
                </ul>
              </div>
            </div>
          ) : (
            <div style={styles.messagesList}>
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const isPayloadExpanded = expandedPayloads[msg.id];

                return (
                  <div
                    key={msg.id}
                    style={{
                      ...styles.messageWrapper,
                      justifyContent: isUser ? 'flex-end' : 'flex-start',
                    }}
                    className="fade-in"
                  >
                    {!isUser && (
                      <div style={styles.agentAvatar}>AI</div>
                    )}

                    <div style={styles.bubbleGroup}>
                      <div
                        style={{
                          ...styles.bubble,
                          backgroundColor: isUser ? 'var(--accent-indigo)' : 'var(--bg-tertiary)',
                          borderColor: isUser ? 'rgba(99, 102, 241, 0.4)' : 'var(--border-color)',
                          borderBottomRightRadius: isUser ? '4px' : '12px',
                          borderBottomLeftRadius: isUser ? '12px' : '4px',
                        }}
                      >
                        <p style={styles.messageText}>{msg.text}</p>

                        {!isUser && msg.payload && (
                          <button
                            onClick={() => togglePayload(msg.id)}
                            style={styles.payloadToggleBtn}
                            title="Inspect message payload metadata"
                          >
                            <Code size={11} style={{ marginRight: '4px' }} />
                            {isPayloadExpanded ? 'Hide API Log' : 'Inspect API Log'}
                          </button>
                        )}
                      </div>

                      {/* Embedded payload viewer */}
                      {!isUser && msg.payload && isPayloadExpanded && (
                        <div style={styles.embeddedPayload} className="glass-panel fade-in">
                          <div style={styles.payloadTitleRow}>
                            <span style={styles.payloadTitleText}>Message Diagnostic Payload</span>
                            <span style={styles.payloadTimestamp}>
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <pre style={styles.payloadPre}>
                            <code>{JSON.stringify(msg.payload, null, 2)}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {sending && (
                <div style={{ ...styles.messageWrapper, justifyContent: 'flex-start' }} className="fade-in">
                  <div style={styles.agentAvatar}>AI</div>
                  <div style={{ ...styles.bubble, backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderBottomLeftRadius: '4px' }}>
                    <div style={styles.typingIndicator}>
                      <div style={styles.typingDot} className="dot-1"></div>
                      <div style={styles.typingDot} className="dot-2"></div>
                      <div style={styles.typingDot} className="dot-3"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Text Area Form */}
      <div style={styles.bottomBar} className="glass-panel">
        <form onSubmit={handleSend} style={styles.form}>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              !activeThreadId
                ? '⚠️ Please select or create a thread to start chatting...'
                : 'Ask your AI Agent... (Press Enter to Send, Shift+Enter for new line)'
            }
            disabled={sending || !activeThreadId}
            style={styles.textarea}
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending || !activeThreadId}
            style={{
              ...styles.sendBtn,
              opacity: !inputText.trim() || sending || !activeThreadId ? 0.4 : 1,
            }}
            className="btn-primary"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </section>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--bg-primary)',
    position: 'relative',
    overflow: 'hidden',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1.5rem',
    borderRadius: '0px',
    borderBottom: '1px solid var(--border-color)',
    borderLeft: 'none',
    borderRight: 'none',
    borderTop: 'none',
    backgroundColor: 'var(--bg-secondary)',
    height: '3.5rem',
  },
  leftMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  metaTitle: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'white',
    fontFamily: 'Outfit, sans-serif',
  },
  threadBadge: {
    fontSize: '0.75rem',
    padding: '0.15rem 0.5rem',
    borderRadius: '6px',
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    border: '1px solid rgba(139, 92, 246, 0.25)',
    color: 'var(--text-purple)',
    fontWeight: 500,
  },
  threadBadgeVal: {
    fontFamily: 'Fira Code, monospace',
    fontWeight: 600,
  },
  noThreadBadge: {
    fontSize: '0.7rem',
    padding: '0.15rem 0.5rem',
    borderRadius: '6px',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: 'var(--status-danger)',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  topActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  metaBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.35rem 0.65rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
  },
  workspaceBody: {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    position: 'relative',
    overflow: 'hidden',
  },
  payloadDrawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '320px',
    height: '100%',
    zIndex: 10,
    backgroundColor: 'var(--bg-glass-active)',
    borderTop: 'none',
    borderLeft: 'none',
    borderBottom: 'none',
    borderRadius: '0px',
    display: 'flex',
    flexDirection: 'column',
    padding: '1.25rem',
    gap: '1rem',
    boxShadow: '10px 0 30px rgba(0, 0, 0, 0.3)',
  },
  drawerHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  drawerTitle: {
    fontSize: '0.95rem',
    fontWeight: 600,
    color: 'white',
  },
  drawerSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    lineHeight: '1.3',
  },
  drawerTextArea: {
    flex: 1,
    backgroundColor: 'var(--bg-primary)',
    color: 'white',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    padding: '0.75rem',
    fontSize: '0.75rem',
    fontFamily: 'Fira Code, monospace',
    outline: 'none',
    resize: 'none',
    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2)',
  },
  tipBanner: {
    display: 'flex',
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    borderRadius: '6px',
    color: 'var(--text-secondary)',
    fontSize: '0.7rem',
    lineHeight: '1.4',
  },
  errorBanner: {
    display: 'flex',
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '6px',
    color: 'var(--status-danger)',
    fontSize: '0.7rem',
    lineHeight: '1.4',
  },
  messageScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '1.5rem',
  },
  welcomeContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '520px',
    margin: '3rem auto',
    textAlign: 'center',
  },
  welcomeIconGroup: {
    width: '64px',
    height: '64px',
    borderRadius: '16px',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    border: '1px solid rgba(139, 92, 246, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1.25rem',
    boxShadow: 'var(--glow-shadow)',
  },
  welcomeTitle: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: 'white',
    marginBottom: '0.5rem',
    background: 'linear-gradient(135deg, white 0%, #c084fc 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  welcomeText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
    marginBottom: '1.5rem',
  },
  welcomeGuide: {
    textAlign: 'left',
    padding: '1.25rem',
    width: '100%',
    backgroundColor: 'var(--bg-secondary)',
  },
  guideTitle: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--text-purple)',
    marginBottom: '0.6rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  guideList: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
    paddingLeft: '1.15rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  messagesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  messageWrapper: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    maxWidth: '85%',
  },
  agentAvatar: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-indigo) 100%)',
    color: 'white',
    fontWeight: 700,
    fontSize: '0.7rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)',
    fontFamily: 'Outfit, sans-serif',
  },
  bubbleGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    maxWidth: '100%',
  },
  bubble: {
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: '1px solid transparent',
    color: 'var(--text-primary)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.15)',
  },
  messageText: {
    fontSize: '0.875rem',
    lineHeight: '1.5',
    whiteSpace: 'pre-wrap',
  },
  payloadToggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-purple)',
    fontSize: '0.68rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    alignSelf: 'flex-start',
    padding: '0.2rem 0',
    opacity: 0.8,
    transition: 'opacity 0.15s ease',
  },
  embeddedPayload: {
    width: '100%',
    maxWidth: '550px',
    backgroundColor: 'rgba(10, 11, 16, 0.85)',
    borderRadius: '8px',
    padding: '0.75rem',
    border: '1px solid var(--border-color)',
  },
  payloadTitleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.4rem',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '0.35rem',
  },
  payloadTitleText: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: 'var(--text-purple)',
    textTransform: 'uppercase',
  },
  payloadTimestamp: {
    fontSize: '0.65rem',
    color: 'var(--text-muted)',
    fontFamily: 'Fira Code, monospace',
  },
  payloadPre: {
    margin: 0,
    backgroundColor: 'transparent',
    overflowX: 'auto',
  },
  payloadPreCode: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    fontFamily: 'Fira Code, monospace',
  },
  typingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
  },
  typingDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--text-muted)',
  },
  bottomBar: {
    padding: '1rem 1.5rem',
    borderTop: '1px solid var(--border-color)',
    borderRadius: '0px',
    borderLeft: 'none',
    borderRight: 'none',
    borderBottom: 'none',
    backgroundColor: 'var(--bg-secondary)',
  },
  form: {
    display: 'flex',
    alignItems: 'stretch',
    gap: '0.75rem',
  },
  textarea: {
    flex: 1,
    height: '2.5rem',
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '0.55rem 0.85rem',
    fontSize: '0.85rem',
    color: 'white',
    resize: 'none',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  sendBtn: {
    width: '2.5rem',
    height: '2.5rem',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

// Stylesheet injection for message wrapper typing animations and focus states
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    textarea:focus {
      border-color: var(--border-focus) !important;
      box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.2);
    }
    .messageWrapper {
      align-self: stretch;
    }
    @keyframes typing-bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-4px); background-color: var(--accent-purple); }
    }
    .typingDot {
      animation: typing-bounce 1.4s infinite ease-in-out;
    }
    .dot-1 { animation-delay: 0s; }
    .dot-2 { animation-delay: 0.2s; }
    .dot-3 { animation-delay: 0.4s; }
    .payloadToggleBtn:hover {
      opacity: 1 !important;
      color: white !important;
    }
  `;
  document.head.appendChild(styleSheet);
}
