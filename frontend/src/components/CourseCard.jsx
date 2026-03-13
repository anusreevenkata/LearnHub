import { useNavigate } from 'react-router-dom'
import StarRating from './StarRating'

export default function CourseCard({ course }) {
  const nav = useNavigate()
  const levelClass = course.level?.toLowerCase()

  return (
    <div className="edu-card" onClick={() => nav(`/course/${course._id}`)}>
      <div className="card-img-wrapper">
        <img
          src={course.thumbnail || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&q=80`}
          alt={course.title}
          loading="lazy"
        />
        <div style={{
          position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6
        }}>
          {course.isFree
            ? <span className="badge-free">FREE</span>
            : <span style={{ background: 'rgba(0,0,0,0.7)', color: '#fff', padding: '3px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700 }}>₹{course.price}</span>
          }
        </div>
      </div>
      <div className="card-body">
        <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
          <span className="badge-cat">{course.category}</span>
          <span className={`badge-level ${levelClass}`}>{course.level}</span>
        </div>

        <h6 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: '0.95rem',
          lineHeight: 1.3,
          marginBottom: '0.5rem',
          color: 'var(--text-primary)',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}>{course.title}</h6>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', flex: 1 }}>
          {course.instructorName || course.instructor?.name || 'Instructor'}
        </p>

        <div className="d-flex align-items-center justify-content-between">
          <StarRating rating={course.rating || 0} size={12} />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <i className="bi bi-play-circle me-1" />{course.duration}
          </span>
        </div>

        {course.totalRatings > 0 && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
            {course.totalRatings?.toLocaleString()} students
          </div>
        )}
      </div>
    </div>
  )
}
