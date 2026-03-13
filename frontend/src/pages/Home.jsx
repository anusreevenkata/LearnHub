import { useState, useEffect, useCallback } from 'react'
import { coursesAPI } from '../services/api'
import CourseCard from '../components/CourseCard'
import Spinner from '../components/Spinner'
import useAuthStore from '../store/authStore'
import { Link } from 'react-router-dom'

export default function Home() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [categories, setCategories] = useState([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [sort, setSort] = useState('newest')

  const limit = 9
  const { isLoggedIn } = useAuthStore()

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit, sort }
      if (search) params.search = search
      if (category) params.category = category
      if (level) params.level = level
      const { data } = await coursesAPI.getAll(params)
      setCourses(data.courses || [])
      setTotal(data.total || 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, search, category, level, sort])

  useEffect(() => { fetchCourses() }, [fetchCourses])

  useEffect(() => {
    coursesAPI.categories().then(r => setCategories(r.data || [])).catch(() => {})
  }, [])

  const totalPages = Math.ceil(total / limit)
  const handleSearch = e => { e.preventDefault(); setPage(1); fetchCourses() }

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-bg" />
        <div className="container-xl">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <span className="section-label">🎓 Learn at your pace</span>
              <h1 className="hero-title">
                Learn skills that<br />
                <span className="accent">shape your future</span>
              </h1>
              <p className="hero-subtitle">
                Explore expert-led courses in development, design, data science, and more. Build real skills, earn certificates.
              </p>
              <div className="d-flex gap-3 mt-4 flex-wrap">
                {!isLoggedIn() ? (
                  <>
                    <Link to="/signup" className="btn-edu-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
                      Start Learning Free <i className="bi bi-arrow-right ms-1" />
                    </Link>
                    <a href="#courses" className="btn-edu-ghost" style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}>
                      Browse Courses
                    </a>
                  </>
                ) : (
                  <a href="#courses" className="btn-edu-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
                    Browse Courses <i className="bi bi-arrow-down ms-1" />
                  </a>
                )}
              </div>
              <div className="hero-stats">
                <div className="hero-stat"><strong>50K+</strong><span>Students</span></div>
                <div className="hero-stat"><strong>200+</strong><span>Courses</span></div>
                <div className="hero-stat"><strong>4.8★</strong><span>Avg Rating</span></div>
              </div>
            </div>
            <div className="col-lg-5 d-none d-lg-flex justify-content-end">
              <div style={{ position: 'relative', width: 420, height: 340 }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(135deg, var(--accent-soft) 0%, transparent 70%)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border-strong)'
                }} />
                {[
                  { icon: '⚛️', title: 'React Course', sub: '12,400 students', pos: { top: 20, left: 20 } },
                  { icon: '🐍', title: 'Python ML', sub: '8,200 students', pos: { top: 130, right: 20 } },
                  { icon: '🎨', title: 'UI/UX Design', sub: '5,800 students', pos: { bottom: 30, left: 40 } },
                ].map((c, i) => (
                  <div key={i} style={{
                    position: 'absolute', ...c.pos,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.75rem 1rem',
                    display: 'flex', alignItems: 'center', gap: 12,
                    boxShadow: 'var(--shadow-card)',
                    minWidth: 180
                  }}>
                    <span style={{ fontSize: 22 }}>{c.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{c.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-5">
        <div className="container-xl">
          <div className="section-header">
            <span className="section-label">All Courses</span>
            <h2>Find your next course</h2>
          </div>

          {/* Search + Filters */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="row g-3">
              <div className="col-lg-5">
                <div style={{ position: 'relative' }}>
                  <i className="bi bi-search" style={{
                    position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--text-muted)', pointerEvents: 'none'
                  }} />
                  <input
                    type="text"
                    className="edu-input"
                    placeholder="Search courses..."
                    style={{ paddingLeft: 36 }}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-sm-4 col-lg-2">
                <select className="edu-select w-100" value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}>
                  <option value="">All Categories</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-sm-4 col-lg-2">
                <select className="edu-select w-100" value={level} onChange={e => { setLevel(e.target.value); setPage(1) }}>
                  <option value="">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="col-sm-4 col-lg-2">
                <select className="edu-select w-100" value={sort} onChange={e => { setSort(e.target.value); setPage(1) }}>
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Top Rated</option>
                  <option value="price-asc">Price: Low</option>
                  <option value="price-desc">Price: High</option>
                </select>
              </div>
              <div className="col-lg-1">
                <button type="submit" className="btn-edu-primary w-100" style={{ justifyContent: 'center' }}>
                  <i className="bi bi-search" />
                </button>
              </div>
            </div>
          </form>

          {/* Results count */}
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Showing {courses.length} of {total} course{total !== 1 ? 's' : ''}
            {search && ` for "${search}"`}
          </div>

          {loading ? <Spinner /> : (
            <>
              {courses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
                  <i className="bi bi-search" style={{ fontSize: 48, display: 'block', marginBottom: '1rem' }} />
                  <h5>No courses found</h5>
                  <p>Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="row g-4">
                  {courses.map(c => (
                    <div key={c._id} className="col-sm-6 col-lg-4">
                      <CourseCard course={c} />
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center gap-2 mt-5">
                  <button
                    className="btn-edu-ghost"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    style={{ padding: '0.5rem 1rem' }}
                  ><i className="bi bi-chevron-left" /></button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      style={{
                        padding: '0.5rem 0.9rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        transition: 'var(--transition)',
                        background: page === p ? 'var(--accent)' : 'transparent',
                        borderColor: page === p ? 'var(--accent)' : 'var(--border-strong)',
                        color: page === p ? '#fff' : 'var(--text-secondary)'
                      }}
                    >{p}</button>
                  ))}
                  <button
                    className="btn-edu-ghost"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    style={{ padding: '0.5rem 1rem' }}
                  ><i className="bi bi-chevron-right" /></button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
