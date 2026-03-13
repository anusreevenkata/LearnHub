import { useState, useEffect } from 'react'
import { adminAPI, coursesAPI } from '../services/api'
import Spinner from '../components/Spinner'
import useUIStore from '../store/uiStore'

export default function AdminPanel() {
  const { toast } = useUIStore()
  const [analytics, setAnalytics] = useState(null)
  const [users, setUsers] = useState([])
  const [courses, setCourses] = useState([])
  const [tab, setTab] = useState('analytics')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const [analRes, usersRes, coursesRes] = await Promise.all([
          adminAPI.analytics(),
          adminAPI.users(),
          coursesAPI.getAll({ limit: 100 })
        ])
        setAnalytics(analRes.data)
        setUsers(usersRes.data)
        setCourses(coursesRes.data.courses || [])
      } catch {} finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  const deleteUser = async id => {
    if (!confirm('Delete this user permanently?')) return
    try {
      await adminAPI.deleteUser(id)
      setUsers(u => u.filter(x => x._id !== id))
      toast.success('User deleted')
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not delete')
    }
  }

  const changeRole = async (id, role) => {
    try {
      await adminAPI.changeRole(id, role)
      setUsers(u => u.map(x => x._id === id ? { ...x, role } : x))
      toast.success('Role updated')
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not update role')
    }
  }

  const deleteCourse = async id => {
    if (!confirm('Delete this course?')) return
    try {
      await adminAPI.deleteCourse(id)
      setCourses(c => c.filter(x => x._id !== id))
      toast.success('Course deleted')
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not delete')
    }
  }

  if (loading) return <Spinner fullPage />

  const TABS = [['analytics', '📊 Analytics'], ['users', '👥 Users'], ['courses', '📚 Courses']]
  const roleColors = { admin: '#ff6b6b', instructor: '#6c63ff', student: '#43e97b' }

  return (
    <div className="container-xl py-5 page-enter">
      <div className="mb-4">
        <span className="section-label">Administration</span>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', letterSpacing: '-0.5px', margin: 0 }}>Admin Panel</h1>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        {TABS.map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '0.5rem 1rem',
              fontWeight: 700, fontSize: '0.875rem',
              fontFamily: 'var(--font-display)',
              color: tab === t ? 'var(--accent)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
              marginBottom: -1
            }}
          >{label}</button>
        ))}
      </div>

      {tab === 'analytics' && analytics && (
        <div>
          <div className="row g-3 mb-5">
            {[
              { icon: '👥', num: analytics.totalUsers, label: 'Total Users' },
              { icon: '📚', num: analytics.totalCourses, label: 'Total Courses' },
              { icon: '🎓', num: analytics.totalEnrollments, label: 'Enrollments' },
              { icon: '💳', num: analytics.totalPayments, label: 'Payments' },
              { icon: '🏆', num: analytics.totalCertificates, label: 'Certificates' },
              { icon: '💰', num: `₹${(analytics.revenue || 0).toLocaleString()}`, label: 'Revenue' },
            ].map(s => (
              <div key={s.label} className="col-6 col-md-4 col-xl-2">
                <div className="dash-stat-card">
                  <div className="stat-icon">{s.icon}</div>
                  <div className="stat-num" style={{ fontSize: '1.6rem' }}>{s.num}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Role distribution */}
          <div className="row g-4">
            <div className="col-md-6">
              <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Users by Role</h5>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                {[['Students', analytics.students, roleColors.student], ['Instructors', analytics.instructors, roleColors.instructor], ['Admins', analytics.admins, roleColors.admin]].map(([role, count, color]) => (
                  <div key={role} style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.875rem' }}>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{role}</span>
                      <span style={{ fontWeight: 700, color }}>{count}</span>
                    </div>
                    <div className="edu-progress">
                      <div className="edu-progress-bar" style={{ width: `${analytics.totalUsers ? (count / analytics.totalUsers) * 100 : 0}%`, background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-md-6">
              <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Platform Activity</h5>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                {[
                  ['Enrollment Rate', analytics.totalEnrollments, analytics.totalUsers, 'var(--accent)'],
                  ['Cert Rate', analytics.totalCertificates, Math.max(1, analytics.totalEnrollments), 'var(--accent-3)'],
                  ['Paid Courses', analytics.paidCourses, Math.max(1, analytics.totalCourses), '#fbbf24'],
                ].map(([label, val, total, color]) => (
                  <div key={label} style={{ marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.875rem' }}>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
                      <span style={{ fontWeight: 700 }}>{Math.round((val / total) * 100)}%</span>
                    </div>
                    <div className="edu-progress">
                      <div className="edu-progress-bar" style={{ width: `${Math.round((val / total) * 100)}%`, background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                  {['User', 'Email', 'Role', 'Joined', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '0.875rem 1.25rem', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                          {u.name?.[0]}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      <select
                        value={u.role}
                        onChange={e => changeRole(u._id, e.target.value)}
                        style={{
                          background: `${roleColors[u.role]}20`,
                          color: roleColors[u.role],
                          border: `1px solid ${roleColors[u.role]}40`,
                          borderRadius: 50,
                          padding: '3px 10px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          appearance: 'none'
                        }}
                      >
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      <button onClick={() => deleteUser(u._id)}
                        style={{ background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: 'var(--accent-2)', borderRadius: 6, padding: '4px 10px', fontSize: '0.78rem', cursor: 'pointer' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                  {['Course', 'Instructor', 'Category', 'Price', 'Rating', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '0.875rem 1.25rem', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {courses.map(c => (
                  <tr key={c._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.875rem 1.25rem', maxWidth: 250 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>{c.instructor?.name || c.instructorName}</td>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      <span className="badge-cat">{c.category}</span>
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.85rem', fontWeight: 700, color: c.isFree ? 'var(--accent-3)' : 'var(--accent)' }}>
                      {c.isFree ? 'FREE' : `₹${c.price}`}
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.85rem', color: '#fbbf24' }}>
                      ★ {c.rating || '—'}
                    </td>
                    <td style={{ padding: '0.875rem 1.25rem' }}>
                      <button onClick={() => deleteCourse(c._id)}
                        style={{ background: 'rgba(255,107,107,0.1)', border: '1px solid rgba(255,107,107,0.3)', color: 'var(--accent-2)', borderRadius: 6, padding: '4px 10px', fontSize: '0.78rem', cursor: 'pointer' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
