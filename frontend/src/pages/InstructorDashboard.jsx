import { useState, useEffect } from 'react'
import { coursesAPI, enrollAPI } from '../services/api'
import Spinner from '../components/Spinner'
import useUIStore from '../store/uiStore'

const EMPTY_COURSE = {
  title: '', description: '', category: 'Web Development', level: 'Beginner',
  price: '', isFree: false, thumbnail: '', duration: '', tags: ''
}
const EMPTY_LESSON = { title: '', videoUrl: '', duration: '' }

const CATEGORIES = ['Web Development', 'Data Science', 'Design', 'DevOps', 'Programming', 'Cybersecurity', 'Mobile', 'Business']

export default function InstructorDashboard() {
  const { toast } = useUIStore()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('courses')
  const [showForm, setShowForm] = useState(false)
  const [editCourse, setEditCourse] = useState(null)
  const [form, setForm] = useState(EMPTY_COURSE)
  const [lessons, setLessons] = useState([{ ...EMPTY_LESSON }])
  const [saving, setSaving] = useState(false)
  const [selectedCourseStudents, setSelectedCourseStudents] = useState(null)
  const [students, setStudents] = useState([])
  const [studentsLoading, setStudentsLoading] = useState(false)

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const { data } = await coursesAPI.mine()
      setCourses(data)
    } catch {} finally { setLoading(false) }
  }

  useEffect(() => { fetchCourses() }, [])

  const openCreate = () => {
    setEditCourse(null)
    setForm(EMPTY_COURSE)
    setLessons([{ ...EMPTY_LESSON }])
    setShowForm(true)
  }

  const openEdit = (course) => {
    setEditCourse(course)
    setForm({
      title: course.title, description: course.description,
      category: course.category, level: course.level,
      price: course.price, isFree: course.isFree,
      thumbnail: course.thumbnail, duration: course.duration,
      tags: course.tags?.join(', ') || ''
    })
    setLessons(course.lessons?.length ? course.lessons.map(l => ({ title: l.title, videoUrl: l.videoUrl, duration: l.duration })) : [{ ...EMPTY_LESSON }])
    setShowForm(true)
  }

  const handleSave = async e => {
    e.preventDefault()
    if (!form.title || !form.description) return toast.error('Validation', 'Title and description required')
    if (lessons.some(l => !l.title)) return toast.error('Validation', 'All lessons need a title')
    setSaving(true)
    try {
      const payload = {
        ...form,
        price: form.isFree ? 0 : Number(form.price),
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        lessons: lessons.filter(l => l.title)
      }
      if (editCourse) {
        await coursesAPI.update(editCourse._id, payload)
        toast.success('Updated!', 'Course updated successfully')
      } else {
        await coursesAPI.create(payload)
        toast.success('Created!', 'Course published successfully')
      }
      setShowForm(false)
      fetchCourses()
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not save course')
    } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    if (!confirm('Delete this course? This cannot be undone.')) return
    try {
      await coursesAPI.delete(id)
      toast.success('Deleted', 'Course removed')
      fetchCourses()
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not delete')
    }
  }

  const viewStudents = async course => {
    setSelectedCourseStudents(course)
    setStudentsLoading(true)
    setTab('students')
    try {
      const { data } = await enrollAPI.students(course._id)
      setStudents(data)
    } catch {} finally { setStudentsLoading(false) }
  }

  const addLesson = () => setLessons(l => [...l, { ...EMPTY_LESSON }])
  const removeLesson = i => setLessons(l => l.filter((_, j) => j !== i))
  const updateLesson = (i, field, val) => setLessons(l => l.map((x, j) => j === i ? { ...x, [field]: val } : x))

  if (loading) return <Spinner fullPage />

  return (
    <div className="container-xl py-5 page-enter">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div>
          <span className="section-label">Dashboard</span>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', letterSpacing: '-0.5px', margin: 0 }}>Instructor Panel</h1>
        </div>
        <button className="btn-edu-primary" onClick={openCreate}>
          <i className="bi bi-plus-lg me-2" />Create Course
        </button>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {[
          { icon: '📚', num: courses.length, label: 'Total Courses' },
          { icon: '👥', num: courses.reduce((s, c) => s + (c.enrolledCount || 0), 0), label: 'Total Students' },
          { icon: '⭐', num: courses.length ? (courses.reduce((s, c) => s + (c.rating || 0), 0) / courses.length).toFixed(1) : '—', label: 'Avg Rating' },
          { icon: '💰', num: `₹${courses.filter(c => !c.isFree).reduce((s, c) => s + c.price, 0).toLocaleString()}`, label: 'Course Value' },
        ].map(s => (
          <div key={s.label} className="col-6 col-lg-3">
            <div className="dash-stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-num">{s.num}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
        {[['courses', 'My Courses'], ['students', 'Students']].map(([t, label]) => (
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

      {tab === 'courses' && (
        courses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <i className="bi bi-journal-plus" style={{ fontSize: 48, display: 'block', marginBottom: '1rem' }} />
            <h5>No courses yet</h5>
            <p>Create your first course to get started</p>
            <button className="btn-edu-primary" onClick={openCreate}>Create Course</button>
          </div>
        ) : (
          <div className="row g-4">
            {courses.map(course => (
              <div key={course._id} className="col-md-6 col-xl-4">
                <div style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden'
                }}>
                  <div style={{ aspectRatio: '16/9', overflow: 'hidden' }}>
                    <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '1.25rem' }}>
                    <div className="d-flex gap-2 mb-2 flex-wrap">
                      <span className="badge-cat">{course.category}</span>
                      {course.isFree ? <span className="badge-free">FREE</span> : <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent)' }}>₹{course.price}</span>}
                    </div>
                    <h6 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.5rem', lineHeight: 1.3 }}>{course.title}</h6>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      {course.lessons?.length} lessons • {course.duration}
                    </div>
                    <div className="d-flex gap-2">
                      <button className="btn-edu-outline flex-fill" style={{ padding: '0.45rem', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => openEdit(course)}>
                        <i className="bi bi-pencil me-1" />Edit
                      </button>
                      <button onClick={() => viewStudents(course)} className="btn-edu-ghost" style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}>
                        <i className="bi bi-people" />
                      </button>
                      <button onClick={() => handleDelete(course._id)} style={{ padding: '0.45rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,107,107,0.3)', background: 'rgba(255,107,107,0.1)', color: 'var(--accent-2)', cursor: 'pointer', fontSize: '0.8rem' }}>
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'students' && (
        <div>
          {selectedCourseStudents && (
            <h5 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
              Students enrolled in: <span style={{ color: 'var(--accent)' }}>{selectedCourseStudents.title}</span>
            </h5>
          )}
          {studentsLoading ? <Spinner /> : students.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <i className="bi bi-people" style={{ fontSize: 40, display: 'block', marginBottom: '1rem' }} />
              <p>No students enrolled yet</p>
            </div>
          ) : (
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    {['Student', 'Enrolled', 'Progress', 'Completed'].map(h => (
                      <th key={h} style={{ padding: '0.875rem 1.25rem', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', textAlign: 'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => {
                    const pct = s.course?.lessons?.length
                      ? Math.round(((s.progress?.length || 0) / s.course.lessons.length) * 100)
                      : 0
                    return (
                      <tr key={s._id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.875rem 1.25rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                              {s.user?.name?.[0]}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.user?.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.user?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.875rem 1.25rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {new Date(s.createdAt).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '0.875rem 1.25rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="edu-progress" style={{ width: 80 }}>
                              <div className="edu-progress-bar" style={{ width: `${pct}%` }} />
                            </div>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{pct}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '0.875rem 1.25rem' }}>
                          {s.completedAt
                            ? <span style={{ color: 'var(--accent-3)', fontSize: '0.82rem', fontWeight: 600 }}><i className="bi bi-check-circle-fill me-1" />Done</span>
                            : <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>In progress</span>
                          }
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Course Form Modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.75)',
          zIndex: 9998,
          display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
          padding: '2rem 1rem',
          backdropFilter: 'blur(4px)',
          overflowY: 'auto'
        }} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-xl)',
            width: '100%', maxWidth: 720,
            padding: '2rem'
          }}>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>{editCourse ? 'Edit Course' : 'Create New Course'}</h5>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>×</button>
            </div>

            <form onSubmit={handleSave}>
              <div className="row g-3 mb-3">
                <div className="col-12">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Course Title *</label>
                  <input className="edu-input" placeholder="e.g. Complete React Developer Bootcamp" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
                </div>
                <div className="col-12">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Description *</label>
                  <textarea className="edu-input" rows={3} placeholder="Describe what students will learn..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required />
                </div>
                <div className="col-sm-6">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Category</label>
                  <select className="edu-select w-100" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-sm-6">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Level</label>
                  <select className="edu-select w-100" value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))}>
                    <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                  </select>
                </div>
                <div className="col-sm-6">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Thumbnail URL</label>
                  <input className="edu-input" placeholder="https://..." value={form.thumbnail} onChange={e => setForm(f => ({ ...f, thumbnail: e.target.value }))} />
                </div>
                <div className="col-sm-6">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Duration</label>
                  <input className="edu-input" placeholder="e.g. 12 hours" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
                </div>
                <div className="col-12">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <input type="checkbox" id="isFree" checked={form.isFree} onChange={e => setForm(f => ({ ...f, isFree: e.target.checked, price: e.target.checked ? 0 : f.price }))}
                      style={{ width: 16, height: 16, accentColor: 'var(--accent)', cursor: 'pointer' }} />
                    <label htmlFor="isFree" style={{ fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Free Course</label>
                  </div>
                  {!form.isFree && (
                    <input className="edu-input" type="number" min="0" placeholder="Price in ₹" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
                  )}
                </div>
                <div className="col-12">
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6, display: 'block', fontWeight: 600 }}>Tags (comma separated)</label>
                  <input className="edu-input" placeholder="react, javascript, frontend" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
                </div>
              </div>

              {/* Lessons */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <label style={{ fontSize: '0.9rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>Lessons</label>
                  <button type="button" className="btn-edu-ghost" style={{ padding: '0.35rem 0.875rem', fontSize: '0.8rem' }} onClick={addLesson}>
                    <i className="bi bi-plus-lg me-1" />Add Lesson
                  </button>
                </div>
                {lessons.map((l, i) => (
                  <div key={i} style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', padding: '1rem', marginBottom: '0.75rem', border: '1px solid var(--border)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)' }}>Lesson {i + 1}</span>
                      {lessons.length > 1 && (
                        <button type="button" onClick={() => removeLesson(i)} style={{ background: 'none', border: 'none', color: 'var(--accent-2)', cursor: 'pointer', fontSize: '0.8rem' }}>
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="row g-2">
                      <div className="col-sm-5">
                        <input className="edu-input" placeholder="Lesson title" value={l.title} onChange={e => updateLesson(i, 'title', e.target.value)} required />
                      </div>
                      <div className="col-sm-5">
                        <input className="edu-input" placeholder="YouTube URL" value={l.videoUrl} onChange={e => updateLesson(i, 'videoUrl', e.target.value)} />
                      </div>
                      <div className="col-sm-2">
                        <input className="edu-input" placeholder="e.g. 15:30" value={l.duration} onChange={e => updateLesson(i, 'duration', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="d-flex gap-3 justify-content-end">
                <button type="button" className="btn-edu-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn-edu-primary" disabled={saving}>
                  {saving ? <><span className="spinner-border spinner-border-sm me-2" />{editCourse ? 'Updating...' : 'Creating...'}</> : editCourse ? 'Update Course' : 'Publish Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
