import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import useAuthStore from '../store/authStore'
import useUIStore from '../store/uiStore'
import { authAPI } from '../services/api'

export default function Navbar() {
  const { user, logout, isLoggedIn, isInstructor, isAdmin } = useAuthStore()
  const { toggleTheme, theme, notifCount, setNotifCount } = useUIStore()
  const nav = useNavigate()
  const [showNotifs, setShowNotifs] = useState(false)
  const [notifs, setNotifs] = useState([])

  useEffect(() => {
    if (isLoggedIn()) {
      authAPI.notifications().then(r => {
        const unread = r.data.filter(n => !n.read)
        setNotifCount(unread.length)
        setNotifs(r.data.slice(0, 5))
      }).catch(() => {})
    }
  }, [isLoggedIn()])

  const handleLogout = () => { logout(); nav('/') }

  const markRead = async () => {
    try {
      await authAPI.markRead()
      setNotifCount(0)
      setNotifs(ns => ns.map(n => ({ ...n, read: true })))
    } catch {}
  }

  return (
    <nav className="navbar navbar-expand-lg">
      <div className="container-xl">
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2">
          <span style={{
            background: 'var(--accent)',
            width: 28, height: 28,
            borderRadius: 7,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14
          }}>⚡</span>
          EduVerse
        </Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain"
          style={{ background: 'var(--border)', border: 'none', padding: '6px 10px', borderRadius: 6 }}>
          <i className="bi bi-list" style={{ color: 'var(--text-primary)', fontSize: 20 }} />
        </button>

        <div className="collapse navbar-collapse" id="navMain">
          <ul className="navbar-nav me-auto ms-3 gap-1">
            <li className="nav-item"><NavLink to="/" className="nav-link" end>Courses</NavLink></li>
            {isLoggedIn() && <li className="nav-item"><NavLink to="/my-courses" className="nav-link">My Learning</NavLink></li>}
            {isInstructor() && <li className="nav-item"><NavLink to="/instructor" className="nav-link">Dashboard</NavLink></li>}
            {isAdmin() && <li className="nav-item"><NavLink to="/admin" className="nav-link">Admin</NavLink></li>}
          </ul>

          <div className="d-flex align-items-center gap-2">
            <button onClick={toggleTheme} className="btn-edu-ghost" style={{ padding: '0.5rem 0.75rem' }}>
              <i className={`bi bi-${theme === 'dark' ? 'sun' : 'moon'}`} />
            </button>

            {isLoggedIn() ? (
              <>
                <div className="position-relative">
                  <button className="btn-edu-ghost" style={{ padding: '0.5rem 0.75rem' }}
                    onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markRead() }}>
                    <i className="bi bi-bell" />
                    {notifCount > 0 && (
                      <span style={{
                        position: 'absolute', top: -3, right: -3,
                        background: 'var(--accent-2)',
                        color: '#fff', borderRadius: '50%',
                        width: 16, height: 16,
                        fontSize: 9, fontWeight: 700,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>{notifCount}</span>
                    )}
                  </button>
                  {showNotifs && (
                    <div style={{
                      position: 'absolute', right: 0, top: '110%',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 'var(--radius-md)',
                      width: 300,
                      boxShadow: 'var(--shadow-card)',
                      zIndex: 9999,
                      overflow: 'hidden'
                    }}>
                      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '0.85rem' }}>
                        Notifications
                      </div>
                      {notifs.length === 0 ? (
                        <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No notifications</div>
                      ) : notifs.map((n, i) => (
                        <div key={i} className={`notif-item ${!n.read ? 'unread' : ''}`}>
                          {!n.read && <div className="notif-dot" />}
                          <div>
                            <div style={{ fontSize: '0.82rem', fontWeight: 500 }}>{n.message}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                              {new Date(n.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="dropdown">
                  <button className="btn-edu-ghost dropdown-toggle" data-bs-toggle="dropdown"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'var(--accent)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, color: '#fff'
                    }}>
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <span style={{ fontSize: '0.85rem', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user?.name?.split(' ')[0]}
                    </span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', minWidth: 160 }}>
                    <li><span className="dropdown-item" style={{ color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'default' }}>{user?.email}</span></li>
                    <li><hr className="dropdown-divider" style={{ borderColor: 'var(--border)' }} /></li>
                    <li><Link to="/my-courses" className="dropdown-item" style={{ color: 'var(--text-primary)', fontSize: '0.875rem' }}>My Courses</Link></li>
                    <li><button className="dropdown-item" onClick={handleLogout} style={{ color: 'var(--accent-2)', fontSize: '0.875rem' }}>Sign Out</button></li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-edu-ghost">Sign In</Link>
                <Link to="/signup" className="btn-edu-primary">Get Started</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
