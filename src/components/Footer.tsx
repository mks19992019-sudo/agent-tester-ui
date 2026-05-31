import React from 'react';
import { Heart } from 'lucide-react';

const GitHubIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg
    height={size}
    width={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    style={{ display: 'inline-block' }}
  >
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

const LinkedInIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg
    height={size}
    width={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    style={{ display: 'inline-block' }}
  >
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

export const Footer: React.FC = () => {
  return (
    <footer style={styles.footerContainer} className="glass-panel">
      <div style={styles.content}>
        <span style={styles.brandText}>AetherAgent Console</span>
        <div style={styles.divider}></div>
        <span style={styles.authorText}>
          Made with{' '}
          <Heart
            size={14}
            fill="#a78bfa"
            color="#a78bfa"
            style={styles.heartIcon}
          />{' '}
          by <span style={styles.authorHighlight}>Mohit</span>
        </span>
      </div>
      <div style={styles.socialGroup}>
        <a
          href="https://github.com/mks19992019-sudo"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.socialLink}
          className="interactive-glow"
          aria-label="GitHub Profile"
        >
          <GitHubIcon size={18} />
        </a>
        <a
          href="https://www.linkedin.com/in/mohit-kumar-suman-4ab261346/"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.socialLink}
          className="interactive-glow"
          aria-label="LinkedIn Profile"
        >
          <LinkedInIcon size={18} />
        </a>
      </div>
    </footer>
  );
};

const styles: Record<string, React.CSSProperties> = {
  footerContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 1.5rem',
    height: '3.5rem',
    borderTop: '1px solid var(--border-color)',
    borderRadius: '0px', // override default glass-panel border radius to anchor it
    borderLeft: 'none',
    borderRight: 'none',
    borderBottom: 'none',
    backgroundColor: 'rgba(10, 11, 16, 0.85)',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.875rem',
  },
  brandText: {
    fontFamily: 'Outfit, sans-serif',
    fontWeight: 600,
    background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-indigo) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  divider: {
    width: '1px',
    height: '14px',
    backgroundColor: 'var(--border-color)',
  },
  authorText: {
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  authorHighlight: {
    color: 'var(--text-primary)',
    fontWeight: 600,
    fontFamily: 'Outfit, sans-serif',
  },
  heartIcon: {
    display: 'inline-block',
    animation: 'pulse-purple 2.5s infinite ease-in-out',
  },
  socialGroup: {
    display: 'flex',
    gap: '0.75rem',
  },
  socialLink: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    color: 'var(--text-secondary)',
    backgroundColor: 'var(--bg-tertiary)',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
  },
};

// Insert heart heartbeat animation keyframe styles dynamically
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = `
    @keyframes pulse-purple {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.15); filter: drop-shadow(0 0 4px var(--accent-purple)); }
    }
    a[aria-label="GitHub Profile"]:hover {
      color: white !important;
      border-color: white !important;
      box-shadow: 0 0 12px rgba(255, 255, 255, 0.2);
      transform: translateY(-2px);
    }
    a[aria-label="LinkedIn Profile"]:hover {
      color: #0077b5 !important;
      border-color: #0077b5 !important;
      box-shadow: 0 0 12px rgba(0, 119, 181, 0.3);
      transform: translateY(-2px);
    }
  `;
  document.head.appendChild(styleSheet);
}
