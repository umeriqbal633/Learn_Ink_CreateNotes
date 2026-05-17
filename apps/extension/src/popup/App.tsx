import { useState, useEffect } from 'react'
import { detectPlatform, PLATFORM_LABELS } from '@learnink/shared'
import type { Platform } from '@learnink/shared'

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthUser { id: string; email: string }

type AppState =
  | { status: 'checking' }
  | { status: 'unauthenticated' }
  | { status: 'login-submitting' }
  | { status: 'ready'; user: AuthUser; platform: Platform; isSupported: boolean }
  | { status: 'generating'; step: string }
  | { status: 'success'; projectId: string }
  | { status: 'error'; message: string; canRetry: boolean }

const SUPPORTED_PLATFORMS: Platform[] = ['chatgpt', 'claude', 'gemini', 'perplexity', 'grok']
const API_URL = import.meta.env.VITE_API_URL ?? 'https://learnink.app'

// ─── Message helpers ──────────────────────────────────────────────────────────

function sendMsg<T>(msg: Record<string, unknown>): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(msg, (response) => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message))
      else resolve(response as T)
    })
  })
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, setState] = useState<AppState>({ status: 'checking' })
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [currentTabId, setCurrentTabId] = useState<number | null>(null)
  const [currentPlatform, setCurrentPlatform] = useState<Platform>('other')

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, async ([tab]) => {
      const platform = tab?.url ? detectPlatform(tab.url) : 'other'
      setCurrentPlatform(platform)
      setCurrentTabId(tab?.id ?? null)

      const { user } = await sendMsg<{ user: AuthUser | null }>({ type: 'CHECK_AUTH' })
      if (!user) {
        setState({ status: 'unauthenticated' })
      } else {
        setState({
          status: 'ready',
          user,
          platform,
          isSupported: SUPPORTED_PLATFORMS.includes(platform),
        })
      }
    })
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoginError('')
    setState({ status: 'login-submitting' })

    const result = await sendMsg<{ user: AuthUser } | { error: string }>({
      type: 'LOGIN',
      email: loginEmail,
      password: loginPassword,
    })

    if ('error' in result) {
      setLoginError(result.error)
      setState({ status: 'unauthenticated' })
    } else {
      setState({
        status: 'ready',
        user: result.user,
        platform: currentPlatform,
        isSupported: SUPPORTED_PLATFORMS.includes(currentPlatform),
      })
    }
  }

  async function handleLogout() {
    await sendMsg({ type: 'LOGOUT' })
    setState({ status: 'unauthenticated' })
  }

  async function handleGenerate() {
    if (currentTabId === null) return
    setState({ status: 'generating', step: 'Extracting conversation…' })

    setTimeout(() => {
      setState((s) => s.status === 'generating' ? { ...s, step: 'Sending to AI…' } : s)
    }, 1500)
    setTimeout(() => {
      setState((s) => s.status === 'generating' ? { ...s, step: 'Generating notes, flashcards & quiz…' } : s)
    }, 3500)

    const result = await sendMsg<{ projectId: string } | { error: string }>({
      type: 'START_GENERATE',
      tabId: currentTabId,
      platform: currentPlatform,
    })

    if ('error' in result) {
      setState({ status: 'error', message: result.error, canRetry: true })
    } else {
      setState({ status: 'success', projectId: result.projectId })
    }
  }

  function goBack() {
    if (state.status !== 'ready') {
      setState({
        status: 'ready',
        user: (state as { user?: AuthUser }).user ?? { id: '', email: '' },
        platform: currentPlatform,
        isSupported: SUPPORTED_PLATFORMS.includes(currentPlatform),
      })
    }
  }

  return (
    <div style={styles.shell}>
      <Header />
      <div style={styles.body}>
        {state.status === 'checking' && <Checking />}
        {(state.status === 'unauthenticated' || state.status === 'login-submitting') && (
          <LoginForm
            email={loginEmail}
            password={loginPassword}
            error={loginError}
            loading={state.status === 'login-submitting'}
            onEmailChange={setLoginEmail}
            onPasswordChange={setLoginPassword}
            onSubmit={handleLogin}
          />
        )}
        {state.status === 'ready' && (
          <ReadyView
            user={state.user}
            platform={state.platform}
            isSupported={state.isSupported}
            onGenerate={handleGenerate}
            onLogout={handleLogout}
          />
        )}
        {state.status === 'generating' && <Generating step={state.step} />}
        {state.status === 'success' && (
          <SuccessView projectId={state.projectId} apiUrl={API_URL} onBack={goBack} />
        )}
        {state.status === 'error' && (
          <ErrorView message={state.message} onRetry={state.canRetry ? goBack : undefined} />
        )}
      </div>
      <Footer />
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Header() {
  return (
    <div style={styles.header}>
      <div style={styles.logo}>
        <span style={{ fontSize: 16 }}>✏️</span>
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 15, color: '#f8fafc' }}>LearnInk</div>
        <div style={{ fontSize: 11, color: '#64748b' }}>AI Study Notes</div>
      </div>
    </div>
  )
}

function Footer() {
  const apiUrl = import.meta.env.VITE_API_URL ?? 'https://learnink.app'
  return (
    <div style={styles.footer}>
      <a
        href={`${apiUrl}/dashboard`}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontSize: 11, color: '#6366f1', textDecoration: 'none' }}
      >
        Open Dashboard →
      </a>
      <span style={{ fontSize: 11, color: '#334155' }}>v1.0.0</span>
    </div>
  )
}

function Checking() {
  return (
    <div style={{ textAlign: 'center', padding: '28px 0', color: '#64748b', fontSize: 13 }}>
      <div style={{ marginBottom: 10, fontSize: 20 }}>⏳</div>
      Checking…
    </div>
  )
}

function LoginForm({
  email, password, error, loading,
  onEmailChange, onPasswordChange, onSubmit,
}: {
  email: string; password: string; error: string; loading: boolean
  onEmailChange: (v: string) => void; onPasswordChange: (v: string) => void
  onSubmit: (e: React.FormEvent) => void
}) {
  const apiUrl = import.meta.env.VITE_API_URL ?? 'https://learnink.app'
  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ textAlign: 'center', marginBottom: 4 }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: '#f8fafc' }}>Sign in to LearnInk</div>
        <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
          No account?{' '}
          <a href={`${apiUrl}/signup`} target="_blank" rel="noopener noreferrer"
            style={{ color: '#818cf8', textDecoration: 'none' }}>
            Sign up free
          </a>
        </div>
      </div>

      {error && (
        <div style={styles.alertError}>{error}</div>
      )}

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => onEmailChange(e.target.value)}
        required
        disabled={loading}
        style={styles.input}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => onPasswordChange(e.target.value)}
        required
        disabled={loading}
        style={styles.input}
      />
      <button type="submit" disabled={loading} style={styles.btnPrimary}>
        {loading ? '⏳ Signing in…' : '→ Sign In'}
      </button>
    </form>
  )
}

function ReadyView({
  user, platform, isSupported, onGenerate, onLogout,
}: {
  user: AuthUser; platform: Platform; isSupported: boolean
  onGenerate: () => void; onLogout: () => void
}) {
  const platformLabel = PLATFORM_LABELS[platform] ?? 'this page'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* User pill */}
      <div style={styles.userPill}>
        <span style={{ fontSize: 11, color: '#94a3b8' }}>{user.email}</span>
        <button onClick={onLogout} style={styles.btnGhost}>Sign out</button>
      </div>

      {isSupported ? (
        <>
          <div style={styles.platformBadge}>
            <span style={{ color: '#4ade80', fontSize: 8 }}>●</span>
            <span style={{ color: '#c4b5fd', fontSize: 13 }}>
              Detected: <strong style={{ color: '#a78bfa' }}>{platformLabel}</strong>
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: 12, lineHeight: '1.6', margin: 0 }}>
            Click below to extract this conversation and generate structured notes, flashcards, and a quiz instantly.
          </p>
          <button onClick={onGenerate} style={styles.btnPrimary}>
            ✨ Generate Study Notes
          </button>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{ fontSize: 28, marginBottom: 10 }}>🔍</div>
          <p style={{ color: '#94a3b8', fontSize: 12, lineHeight: '1.6' }}>
            LearnInk works on ChatGPT, Claude, Gemini, Perplexity, and Grok.
            Navigate to one of those platforms.
          </p>
        </div>
      )}
    </div>
  )
}

function Generating({ step }: { step: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <div style={{ fontSize: 28, marginBottom: 12 }}>⚙️</div>
      <div style={{ color: '#c4b5fd', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
        {step}
      </div>
      <div style={{ ...styles.progressBar }}>
        <div style={{ ...styles.progressFill, animation: 'pulse 1.5s ease-in-out infinite' }} />
      </div>
      <p style={{ color: '#475569', fontSize: 11, marginTop: 10 }}>
        This usually takes 10–20 seconds
      </p>
    </div>
  )
}

function SuccessView({
  projectId, apiUrl, onBack,
}: {
  projectId: string; apiUrl: string; onBack: () => void
}) {
  return (
    <div style={{ textAlign: 'center', padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 36 }}>🎉</div>
      <div>
        <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: 14 }}>Notes generated!</div>
        <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
          Your study notes, flashcards, and quiz are ready.
        </div>
      </div>
      <a
        href={`${apiUrl}/dashboard/notes/${projectId}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{ ...styles.btnPrimary, display: 'block', textAlign: 'center', textDecoration: 'none' } as React.CSSProperties}
      >
        Open Notes →
      </a>
      <button onClick={onBack} style={styles.btnGhostFull}>
        Generate Another
      </button>
    </div>
  )
}

function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={styles.alertError}>
        <strong>Error:</strong> {message}
      </div>
      {onRetry && (
        <button onClick={onRetry} style={styles.btnOutline}>
          ← Try Again
        </button>
      )}
    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
  shell: {
    display: 'flex' as const,
    flexDirection: 'column' as const,
    minHeight: '100%',
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 10,
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    padding: '14px 16px',
  },
  logo: {
    width: 30, height: 30, borderRadius: 8,
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  body: { flex: 1, padding: '14px 16px', display: 'flex', flexDirection: 'column' as const, gap: 10 },
  footer: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    borderTop: '1px solid rgba(255,255,255,0.07)', padding: '10px 16px',
  },
  input: {
    width: '100%', padding: '9px 12px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
    color: '#f8fafc', fontSize: 13, fontFamily: 'system-ui, sans-serif',
    outline: 'none', boxSizing: 'border-box' as const,
  },
  btnPrimary: {
    width: '100%', padding: '10px 16px',
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: '#fff',
    border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'system-ui, sans-serif',
  },
  btnOutline: {
    width: '100%', padding: '9px 16px',
    background: 'transparent', color: '#a78bfa',
    border: '1px solid rgba(124,58,237,0.4)', borderRadius: 8, fontSize: 13,
    cursor: 'pointer', fontFamily: 'system-ui, sans-serif',
  },
  btnGhost: {
    background: 'none', border: 'none', color: '#64748b',
    fontSize: 11, cursor: 'pointer', padding: '2px 6px', borderRadius: 4,
  },
  btnGhostFull: {
    width: '100%', background: 'none', border: 'none', color: '#64748b',
    fontSize: 12, cursor: 'pointer', padding: '8px',
  },
  alertError: {
    padding: '10px 12px', borderRadius: 8,
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5', fontSize: 12, lineHeight: '1.5',
  },
  userPill: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '6px 10px', background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8,
  },
  platformBadge: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '8px 10px', borderRadius: 8,
    background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)',
  },
  progressBar: {
    width: '100%', height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 4,
    overflow: 'hidden', margin: '4px 0',
  },
  progressFill: {
    height: '100%', width: '60%', borderRadius: 4,
    background: 'linear-gradient(90deg, #7c3aed, #818cf8)',
  },
}
