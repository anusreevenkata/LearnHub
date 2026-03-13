import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { coursesAPI, enrollAPI } from '../services/api'
import Spinner from '../components/Spinner'
import useUIStore from '../store/uiStore'

function getYouTubeId(url) {
  if (!url) return null
  // Handle all YouTube URL formats
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /embed\/([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return m[1]
  }
  return null
}

export default function CoursePlayer() {
  const { courseId } = useParams()
  const nav = useNavigate()
  const { toast } = useUIStore()

  const [course, setCourse] = useState(null)
  const [enrollment, setEnrollment] = useState(null)
  const [currentLesson, setCurrentLesson] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const [courseRes, enrollRes] = await Promise.all([
          coursesAPI.getOne(courseId),
          enrollAPI.myCourses()
        ])
        const c = courseRes.data.course
        setCourse(c)
        const enroll = enrollRes.data.find(e => e.course?._id === courseId || e.course === courseId)
        if (!enroll) { nav('/'); return }
        setEnrollment(enroll)
      } catch { nav('/') }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [courseId])

  const markComplete = async (lessonIndex) => {
    try {
      const { data } = await enrollAPI.updateProgress(courseId, lessonIndex)
      setEnrollment(prev => ({
        ...prev,
        progress: data.progress,
        completedAt: data.completedAt
      }))
      if (data.completedAt) {
        toast.success('Course Complete! 🎉', 'You can now download your certificate')
      }
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not save progress')
    }
  }

  const goNext = () => {
    if (currentLesson < course.lessons.length - 1) setCurrentLesson(l => l + 1)
  }

  if (loading) return <Spinner fullPage />
  if (!course || !enrollment) return null

  const lesson = course.lessons[currentLesson]
  const videoId = getYouTubeId(lesson?.videoUrl)
  const isCompleted = idx => enrollment.progress?.includes(idx)
  const progress = enrollment.progress?.length || 0
  const totalLessons = course.lessons.length
  const pct = Math.round((progress / totalLessons) * 100)

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh' }}>
      {/* Top bar */}
      <div style={{
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <Link to={`/course/${courseId}`} style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
          <i className="bi bi-arrow-left" /> Back
        </Link>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, fontFamily: 'var(--font-display)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{course.title}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div className="edu-progress" style={{ width: 120 }}>
            <div className="edu-progress-bar" style={{ width: `${pct}%` }} />
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{pct}%</span>
          {enrollment.completedAt && (
            <Link to={`/certificate/${courseId}`} className="btn-edu-primary" style={{ padding: '0.4rem 0.875rem', fontSize: '0.78rem', textDecoration: 'none' }}>
              <i className="bi bi-award me-1" />Certificate
            </Link>
          )}
        </div>
      </div>

      <div className="player-layout">
        {/* Main content */}
        <div className="player-main">
          {/* Video */}
          <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.5rem', background: '#000', position: 'relative' }}>
            {videoId ? (
              <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                <iframe
                  key={`${courseId}-${currentLesson}-${videoId}`}
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&showinfo=0&fs=1&cc_load_policy=0&iv_load_policy=3&autohide=1`}
                  title={lesson.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '100%', height: '100%',
                    border: 'none', display: 'block'
                  }}
                />
              </div>
            ) : (
              <div style={{
                aspectRatio: '16/9',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--bg-elevated)',
                color: 'var(--text-muted)'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <i className="bi bi-play-circle" style={{ fontSize: 48, display: 'block', marginBottom: 12 }} />
                  <div style={{ fontSize: '0.9rem' }}>No video URL set for this lesson</div>
                  <div style={{ fontSize: '0.78rem', marginTop: 6, color: 'var(--text-muted)' }}>Add a YouTube URL in the instructor dashboard</div>
                </div>
              </div>
            )}
          </div>

          {/* Lesson info */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                  Lesson {currentLesson + 1} of {totalLessons}
                </div>
                <h2 style={{ fontSize: 'clamp(1.2rem, 2vw, 1.5rem)', fontFamily: 'var(--font-display)', letterSpacing: '-0.3px', margin: 0 }}>{lesson?.title}</h2>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                {!isCompleted(currentLesson) && (
                  <button className="btn-edu-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => markComplete(currentLesson)}>
                    <i className="bi bi-check-circle me-1" />Mark Complete
                  </button>
                )}
                {isCompleted(currentLesson) && (
                  <span style={{ color: 'var(--accent-3)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <i className="bi bi-check-circle-fill" />Completed
                  </span>
                )}
                {currentLesson < totalLessons - 1 && (
                  <button className="btn-edu-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={goNext}>
                    Next <i className="bi bi-arrow-right ms-1" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Progress overview */}
          <div style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Course Progress</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--accent)' }}>{progress}/{totalLessons} lessons</span>
            </div>
            <div className="edu-progress" style={{ height: 8 }}>
              <div className="edu-progress-bar" style={{ width: `${pct}%` }} />
            </div>
            {enrollment.completedAt && (
              <div style={{ marginTop: 12, padding: '0.75rem', background: 'rgba(67,233,123,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <i className="bi bi-trophy-fill" style={{ color: 'var(--accent-3)' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--accent-3)', fontWeight: 600 }}>
                  Course completed on {new Date(enrollment.completedAt).toLocaleDateString()}!
                </span>
                <Link to={`/certificate/${courseId}`} className="btn-edu-primary ms-auto" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none' }}>
                  Download Certificate
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="player-sidebar">
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>Course Content</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>{progress}/{totalLessons} completed</div>
          </div>
          {course.lessons.map((l, i) => (
            <div
              key={i}
              className={`lesson-item ${currentLesson === i ? 'active' : ''} ${isCompleted(i) ? 'completed' : ''}`}
              onClick={() => setCurrentLesson(i)}
            >
              <span className="lesson-icon">
                {isCompleted(i)
                  ? <i className="bi bi-check-circle-fill" style={{ color: 'var(--accent-3)' }} />
                  : currentLesson === i
                    ? <i className="bi bi-play-circle-fill" style={{ color: 'var(--accent)' }} />
                    : <i className="bi bi-play-circle" />
                }
              </span>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{
                  fontSize: '0.82rem',
                  fontWeight: currentLesson === i ? 600 : 400,
                  color: currentLesson === i ? 'var(--accent)' : isCompleted(i) ? 'var(--text-muted)' : 'var(--text-primary)',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                }}>{l.title}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{l.duration}</div>
              </div>
            </div>
          ))}

          {/* Quiz link */}
          <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
            <Link to={`/quiz/${courseId}`} className="btn-edu-outline d-block text-center" style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '0.6rem' }}>
              <i className="bi bi-question-circle me-2" />Take Quiz
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
