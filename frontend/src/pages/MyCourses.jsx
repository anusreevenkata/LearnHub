import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { enrollAPI } from '../services/api'
import Spinner from '../components/Spinner'

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    enrollAPI.myCourses().then(r => setEnrollments(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const filtered = enrollments.filter(e => {
    if (filter === 'completed') return !!e.completedAt
    if (filter === 'in-progress') return !e.completedAt
    return true
  })

  if (loading) return <Spinner fullPage />

  return (
    <div className="container-xl py-5 page-enter">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <span className="section-label">Learning</span>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', letterSpacing: '-0.5px', margin: 0 }}>My Courses</h1>
        </div>
        <div className="d-flex gap-2">
          {['all', 'in-progress', 'completed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding: '0.45rem 1rem', borderRadius: 50, fontSize: '0.82rem', fontWeight: 600,
                border: '1.5px solid', cursor: 'pointer', transition: 'var(--transition)',
                background: filter === f ? 'var(--accent)' : 'transparent',
                borderColor: filter === f ? 'var(--accent)' : 'var(--border-strong)',
                color: filter === f ? '#fff' : 'var(--text-secondary)',
                textTransform: 'capitalize'
              }}
            >{f.replace('-', ' ')}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '6rem 2rem', color: 'var(--text-muted)' }}>
          <i className="bi bi-journal-bookmark" style={{ fontSize: 56, display: 'block', marginBottom: '1.25rem' }} />
          <h4 style={{ fontFamily: 'var(--font-display)' }}>No courses here</h4>
          <p style={{ marginBottom: '2rem' }}>Start your learning journey today</p>
          <Link to="/" className="btn-edu-primary" style={{ textDecoration: 'none' }}>Browse Courses</Link>
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map(enrollment => {
            const course = enrollment.course
            if (!course) return null
            const total = course.lessons?.length || 1
            const done = enrollment.progress?.length || 0
            const pct = Math.round((done / total) * 100)
            return (
              <div key={enrollment._id} className="col-md-6 col-lg-4">
                <div style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'var(--transition)'
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(-3px)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}
                >
                  <div style={{ position: 'relative', aspectRatio: '16/9', overflow: 'hidden' }}>
                    <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {enrollment.completedAt && (
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'rgba(67,233,123,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <div style={{ background: 'rgba(0,0,0,0.7)', borderRadius: '50%', width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="bi bi-trophy-fill" style={{ color: '#43e97b', fontSize: 22 }} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <span className={`badge-level ${course.level?.toLowerCase()}`} style={{ alignSelf: 'flex-start', marginBottom: 8 }}>{course.level}</span>
                    <h6 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.3, marginBottom: '0.5rem', flex: 1 }}>{course.title}</h6>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      {course.instructor?.name}
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Progress</span>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: pct === 100 ? 'var(--accent-3)' : 'var(--accent)' }}>{pct}%</span>
                      </div>
                      <div className="edu-progress">
                        <div className="edu-progress-bar" style={{ width: `${pct}%`, background: pct === 100 ? 'linear-gradient(90deg, #43e97b, #38f9d7)' : undefined }} />
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>{done}/{total} lessons complete</div>
                    </div>

                    <div className="d-flex gap-2">
                      <Link to={`/player/${course._id}`} className="btn-edu-primary flex-fill text-center"
                        style={{ textDecoration: 'none', padding: '0.55rem', fontSize: '0.82rem', justifyContent: 'center' }}>
                        {pct === 0 ? 'Start' : 'Continue'} <i className="bi bi-play-fill ms-1" />
                      </Link>
                      {enrollment.completedAt && (
                        <Link to={`/certificate/${course._id}`}
                          style={{
                            textDecoration: 'none', padding: '0.55rem 0.875rem',
                            borderRadius: 'var(--radius-sm)', fontSize: '0.82rem',
                            background: 'rgba(67,233,123,0.15)', color: 'var(--accent-3)',
                            border: '1px solid rgba(67,233,123,0.3)',
                            display: 'flex', alignItems: 'center', gap: 4
                          }}>
                          <i className="bi bi-award" />
                        </Link>
                      )}
                      <Link to={`/quiz/${course._id}`}
                        style={{
                          textDecoration: 'none', padding: '0.55rem 0.875rem',
                          borderRadius: 'var(--radius-sm)', fontSize: '0.82rem',
                          background: 'var(--accent-soft)', color: 'var(--accent)',
                          border: '1px solid rgba(108,99,255,0.3)',
                          display: 'flex', alignItems: 'center', gap: 4
                        }}>
                        <i className="bi bi-question-circle" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
