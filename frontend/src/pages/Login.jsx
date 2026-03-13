import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import useUIStore from '../store/uiStore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const { login, loading } = useAuthStore()
  const { toast } = useUIStore()
  const nav = useNavigate()
  const loc = useLocation()
  const from = loc.state?.from?.pathname || '/'

  const handleSubmit = async e => {
    e.preventDefault()
    if (!email || !password) return toast.error('Validation', 'Please fill all fields')
    const res = await login(email, password)
    if (res.success) {
      toast.success('Welcome back!', 'Logged in successfully')
      const dest = from === '/login' || from === '/' ? '/' : from
      // Use window.location for hard redirect to ensure state is fresh
      setTimeout(() => { window.location.href = dest }, 300)
    } else {
      toast.error('Login failed', res.error)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card page-enter">
        <div className="text-center mb-4">
          <div style={{
            width: 52, height: 52, background: 'var(--accent)', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, margin: '0 auto 1rem'
          }}>⚡</div>
          <h1>Welcome back</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Sign in to continue learning</p>
        </div>

        {/* Demo accounts */}
        <div style={{
          background: 'var(--accent-soft)',
          border: '1px solid var(--accent)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.875rem 1rem',
          marginBottom: '1.5rem',
          fontSize: '0.8rem'
        }}>
          <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--accent)' }}>Demo Accounts</div>
          {[
            ['Admin', 'admin@eduverse.com', 'admin123'],
            ['Instructor', 'sarah@eduverse.com', 'pass123'],
            ['Student', 'alex@eduverse.com', 'pass123'],
          ].map(([role, e, p]) => (
            <div key={role} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)', width: 70 }}>{role}:</span>
              <code style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{e}</code>
              <button
                type="button"
                onClick={() => { setEmail(e); setPassword(p) }}
                style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 4, padding: '1px 8px', fontSize: '0.7rem', cursor: 'pointer', marginLeft: 'auto' }}
              >Use</button>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Email</label>
            <input type="email" className="edu-input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-4">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                className="edu-input"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                style={{ paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <i className={`bi bi-eye${showPw ? '-slash' : ''}`} />
              </button>
            </div>
          </div>
          <button type="submit" className="btn-edu-primary w-100" style={{ justifyContent: 'center', padding: '0.8rem', fontSize: '0.95rem' }} disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Signing in...</> : 'Sign In'}
          </button>
        </form>

        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
          Don't have an account? <Link to="/signup" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  )
}
