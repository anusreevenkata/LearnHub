import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import useUIStore from '../store/uiStore'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })
  const [showPw, setShowPw] = useState(false)
  const { signup, loading } = useAuthStore()
  const { toast } = useUIStore()
  const nav = useNavigate()

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) return toast.error('Validation', 'Please fill all fields')
    if (form.password.length < 6) return toast.error('Validation', 'Password must be at least 6 characters')
    const res = await signup(form.name, form.email, form.password, form.role)
    if (res.success) {
      toast.success('Account created!', 'Welcome to EduVerse')
      nav('/')
    } else {
      toast.error('Signup failed', res.error)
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
          }}>✨</div>
          <h1>Create account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Start your learning journey today</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Full Name</label>
            <input name="name" type="text" className="edu-input" placeholder="John Doe" value={form.name} onChange={change} required />
          </div>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Email</label>
            <input name="email" type="email" className="edu-input" placeholder="you@example.com" value={form.email} onChange={change} required />
          </div>
          <div className="mb-3">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                name="password" type={showPw ? 'text' : 'password'}
                className="edu-input" placeholder="Min. 6 characters"
                value={form.password} onChange={change} required
                style={{ paddingRight: 44 }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <i className={`bi bi-eye${showPw ? '-slash' : ''}`} />
              </button>
            </div>
          </div>
          <div className="mb-4">
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>I want to</label>
            <div className="d-flex gap-3">
              {[['student', '📚 Learn'], ['instructor', '🎓 Teach']].map(([val, label]) => (
                <button
                  key={val} type="button"
                  onClick={() => setForm(f => ({ ...f, role: val }))}
                  style={{
                    flex: 1, padding: '0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${form.role === val ? 'var(--accent)' : 'var(--border-strong)'}`,
                    background: form.role === val ? 'var(--accent-soft)' : 'transparent',
                    color: form.role === val ? 'var(--accent)' : 'var(--text-secondary)',
                    fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                >{label}</button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-edu-primary w-100" style={{ justifyContent: 'center', padding: '0.8rem', fontSize: '0.95rem' }} disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Creating account...</> : 'Create Account'}
          </button>
        </form>

        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
