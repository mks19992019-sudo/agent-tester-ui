import React, { useState } from 'react';
import { Plus, Search, MessageSquare, Trash2, Key, ChevronDown, ChevronUp, Edit3, Check, X } from 'lucide-react';

export interface Thread {
  id: string;
  name: string;
  createdAt: number;
}

interface ThreadSidebarProps {
  threads: Thread[];
  activeThreadId: string | null;
  setActiveThreadId: (id: string | null) => void;
  createThread: (customId?: string) => void;
  deleteThread: (id: string) => void;
  renameThread: (id: string, name: string) => void;
  headers: Record<string, string>;
  setHeaders: (headers: Record<string, string>) => void;
}

export const ThreadSidebar: React.FC<ThreadSidebarProps> = ({
  threads,
  activeThreadId,
  setActiveThreadId,
  createThread,
  deleteThread,
  renameThread,
  headers,
  setHeaders,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showHeaders, setShowHeaders] = useState(false);
  const [newHeaderKey, setNewHeaderKey] = useState('');
  const [newHeaderVal, setNewHeaderVal] = useState('');
  const [editingThreadId, setEditingThreadId] = useState<string | null>(null);
  const [editingThreadName, setEditingThreadName] = useState('');

  const [customThreadInput, setCustomThreadInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const filteredThreads = threads.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (customThreadInput.trim()) {
      createThread(customThreadInput.trim());
      setCustomThreadInput('');
      setShowCustomInput(false);
    }
  };

  const handleAddHeader = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHeaderKey.trim() && newHeaderVal.trim()) {
      setHeaders({
        ...headers,
        [newHeaderKey.trim()]: newHeaderVal.trim(),
      });
      setNewHeaderKey('');
      setNewHeaderVal('');
    }
  };

  const handleRemoveHeader = (key: string) => {
    const updated = { ...headers };
    delete updated[key];
    setHeaders(updated);
  };

  const startEditing = (thread: Thread) => {
    setEditingThreadId(thread.id);
    setEditingThreadName(thread.name);
  };

  const saveRename = (id: string) => {
    if (editingThreadName.trim()) {
      renameThread(id, editingThreadName.trim());
      setEditingThreadId(null);
    }
  };

  return (
    <aside style={styles.sidebar} className="glass-panel">
      {/* Search & Actions Panel */}
      <div style={styles.topSection}>
        <div style={styles.titleRow}>
          <h2 style={styles.sidebarTitle}>Testing Threads</h2>
          <span style={styles.threadCountBadge}>{threads.length}</span>
        </div>

        <div style={styles.searchWrapper}>
          <Search size={14} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search threads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.btnGroup}>
          <button
            onClick={() => createThread()}
            style={{ ...styles.actionBtn, flex: 1 }}
            className="btn-primary"
          >
            <Plus size={16} /> New Thread
          </button>
          <button
            onClick={() => setShowCustomInput(!showCustomInput)}
            style={styles.customIdBtn}
            className="btn-secondary"
            title="Set custom Thread ID"
          >
            ID
          </button>
        </div>

        {showCustomInput && (
          <form onSubmit={handleCreateCustom} style={styles.customIdForm} className="fade-in">
            <input
              type="text"
              placeholder="Enter Custom ID..."
              value={customThreadInput}
              onChange={(e) => setCustomThreadInput(e.target.value)}
              style={styles.customIdInput}
              required
            />
            <div style={styles.customIdActions}>
              <button type="submit" style={styles.miniBtnOk} className="btn-primary">
                <Check size={12} />
              </button>
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                style={styles.miniBtnCancel}
                className="btn-secondary"
              >
                <X size={12} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Threads List */}
      <div style={styles.listContainer}>
        {filteredThreads.length === 0 ? (
          <div style={styles.emptyState}>
            <MessageSquare size={32} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No threads found</p>
          </div>
        ) : (
          filteredThreads.map((thread) => {
            const isActive = activeThreadId === thread.id;
            const isEditing = editingThreadId === thread.id;

            return (
              <div
                key={thread.id}
                style={{
                  ...styles.threadItem,
                  borderColor: isActive ? 'var(--accent-purple)' : 'var(--border-color)',
                  backgroundColor: isActive ? 'rgba(139, 92, 246, 0.08)' : 'transparent',
                }}
                className="interactive-glow"
              >
                <div
                  onClick={() => !isEditing && setActiveThreadId(thread.id)}
                  style={styles.threadItemBody}
                >
                  <MessageSquare
                    size={15}
                    style={{
                      color: isActive ? 'var(--accent-purple)' : 'var(--text-secondary)',
                      flexShrink: 0,
                    }}
                  />
                  
                  {isEditing ? (
                    <input
                      type="text"
                      value={editingThreadName}
                      onChange={(e) => setEditingThreadName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveRename(thread.id)}
                      style={styles.editInput}
                      autoFocus
                    />
                  ) : (
                    <div style={styles.threadText}>
                      <span style={styles.threadName}>{thread.name}</span>
                      <span style={styles.threadId}>{thread.id}</span>
                    </div>
                  )}
                </div>

                <div style={styles.itemActions}>
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => saveRename(thread.id)}
                        style={styles.itemActionBtn}
                        title="Save rename"
                      >
                        <Check size={13} style={{ color: 'var(--status-success)' }} />
                      </button>
                      <button
                        onClick={() => setEditingThreadId(null)}
                        style={styles.itemActionBtn}
                        title="Cancel"
                      >
                        <X size={13} style={{ color: 'var(--status-danger)' }} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEditing(thread)}
                        style={styles.itemActionBtn}
                        title="Rename thread"
                      >
                        <Edit3 size={13} style={{ color: 'var(--text-secondary)' }} />
                      </button>
                      <button
                        onClick={() => deleteThread(thread.id)}
                        style={styles.itemActionBtn}
                        title="Delete thread"
                      >
                        <Trash2 size={13} style={{ color: 'var(--status-danger)' }} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Global Headers Drawer */}
      <div style={styles.headersSection} className="glass-panel">
        <div
          onClick={() => setShowHeaders(!showHeaders)}
          style={styles.headersHeader}
        >
          <div style={styles.headersTitleRow}>
            <Key size={14} style={{ color: 'var(--accent-purple)' }} />
            <span style={styles.headersTitle}>Custom HTTP Headers</span>
          </div>
          {showHeaders ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </div>

        {showHeaders && (
          <div style={styles.headersBody} className="fade-in">
            {Object.keys(headers).length === 0 ? (
              <p style={styles.noHeaders}>No custom headers configured.</p>
            ) : (
              <div style={styles.headersList}>
                {Object.entries(headers).map(([k, v]) => (
                  <div key={k} style={styles.headerRow}>
                    <div style={styles.headerKVPair}>
                      <span style={styles.headerK}>{k}</span>
                      <span style={styles.headerV} title={v}>
                        {v.length > 20 ? v.substring(0, 17) + '...' : v}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveHeader(k)}
                      style={styles.headerDelBtn}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddHeader} style={styles.headerForm}>
              <input
                type="text"
                placeholder="Key (e.g. Authorization)"
                value={newHeaderKey}
                onChange={(e) => setNewHeaderKey(e.target.value)}
                style={styles.headerInput}
                required
              />
              <input
                type="text"
                placeholder="Value (e.g. Bearer token)"
                value={newHeaderVal}
                onChange={(e) => setNewHeaderVal(e.target.value)}
                style={styles.headerInput}
                required
              />
              <button type="submit" style={styles.headerAddBtn} className="btn-primary">
                Add Header
              </button>
            </form>
          </div>
        )}
      </div>
    </aside>
  );
};

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: '280px',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid var(--border-color)',
    borderRadius: '0px',
    borderLeft: 'none',
    borderTop: 'none',
    borderBottom: 'none',
    backgroundColor: 'var(--bg-secondary)',
    overflow: 'hidden',
  },
  topSection: {
    padding: '1.25rem 1rem',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sidebarTitle: {
    fontSize: '0.9rem',
    textTransform: 'uppercase',
    color: 'var(--text-purple)',
    fontWeight: 700,
    letterSpacing: '0.05em',
  },
  threadCountBadge: {
    fontSize: '0.75rem',
    padding: '0.1rem 0.4rem',
    borderRadius: '10px',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-secondary)',
    fontFamily: 'Outfit, sans-serif',
    fontWeight: 600,
  },
  searchWrapper: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.45rem 0.75rem',
    gap: '0.5rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-primary)',
  },
  searchInput: {
    backgroundColor: 'transparent',
    border: 'none',
    outline: 'none',
    fontSize: '0.8rem',
    color: 'white',
    width: '100%',
  },
  btnGroup: {
    display: 'flex',
    gap: '0.5rem',
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    padding: '0.45rem 0',
    borderRadius: '8px',
    fontSize: '0.85rem',
  },
  customIdBtn: {
    padding: '0 0.75rem',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  customIdForm: {
    display: 'flex',
    flexDirection: 'row',
    gap: '0.4rem',
    alignItems: 'center',
    padding: '0.5rem',
    backgroundColor: 'var(--bg-tertiary)',
    borderRadius: '6px',
    border: '1px solid rgba(139, 92, 246, 0.2)',
  },
  customIdInput: {
    flex: 1,
    padding: '0.3rem 0.5rem',
    borderRadius: '4px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'white',
    fontSize: '0.75rem',
    fontFamily: 'Fira Code, monospace',
    outline: 'none',
  },
  customIdActions: {
    display: 'flex',
    gap: '0.25rem',
  },
  miniBtnOk: {
    padding: '0.3rem 0.4rem',
    borderRadius: '4px',
  },
  miniBtnCancel: {
    padding: '0.3rem 0.4rem',
    borderRadius: '4px',
  },
  listContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '0.75rem 0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '2rem 1rem',
  },
  threadItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.6rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
  },
  threadItemBody: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    flex: 1,
    overflow: 'hidden',
  },
  threadText: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  threadName: {
    fontSize: '0.8rem',
    fontWeight: 500,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  threadId: {
    fontSize: '0.65rem',
    color: 'var(--text-muted)',
    fontFamily: 'Fira Code, monospace',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  editInput: {
    backgroundColor: 'var(--bg-primary)',
    border: '1px solid var(--accent-purple)',
    borderRadius: '4px',
    color: 'white',
    fontSize: '0.8rem',
    padding: '0.1rem 0.3rem',
    outline: 'none',
    width: '100%',
  },
  itemActions: {
    display: 'flex',
    gap: '0.2rem',
    opacity: 0, // hidden by default, shown on hover via stylesheet injection
    transition: 'opacity 0.15s ease',
  },
  itemActionBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.2rem',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headersSection: {
    borderTop: '1px solid var(--border-color)',
    borderRadius: '0px',
    borderLeft: 'none',
    borderRight: 'none',
    borderBottom: 'none',
    backgroundColor: 'var(--bg-tertiary)',
  },
  headersHeader: {
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    userSelect: 'none',
  },
  headersTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  headersTitle: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'white',
    textTransform: 'uppercase',
  },
  headersBody: {
    padding: '0 1rem 1rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  noHeaders: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
  },
  headersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.35rem 0.5rem',
    borderRadius: '6px',
    backgroundColor: 'rgba(10, 11, 16, 0.4)',
    border: '1px solid var(--border-color)',
  },
  headerKVPair: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  headerK: {
    fontSize: '0.65rem',
    fontWeight: 600,
    color: 'var(--text-purple)',
    fontFamily: 'Fira Code, monospace',
  },
  headerV: {
    fontSize: '0.65rem',
    color: 'var(--text-secondary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  headerDelBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '0.1rem',
  },
  headerForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    marginTop: '0.25rem',
  },
  headerInput: {
    padding: '0.35rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-primary)',
    color: 'white',
    fontSize: '0.75rem',
    outline: 'none',
  },
  headerAddBtn: {
    padding: '0.35rem 0',
    borderRadius: '6px',
    fontSize: '0.75rem',
  },
};

// Stylesheet injection for hover behaviors
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    .interactive-glow:hover .item-actions,
    div[style*="threadItem"]:hover div[style*="itemActions"] {
      opacity: 1 !important;
    }
    div[style*="itemActionBtn"]:hover {
      background-color: rgba(255, 255, 255, 0.05) !important;
    }
  `;
  document.head.appendChild(styleSheet);
}
