import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { coursesAPI, enrollAPI, paymentAPI, reviewAPI } from '../services/api'
import StarRating from '../components/StarRating'
import Spinner from '../components/Spinner'
import useAuthStore from '../store/authStore'
import useUIStore from '../store/uiStore'

export default function CourseDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user, isLoggedIn } = useAuthStore()
  const { toast } = useUIStore()

  const [course, setCourse] = useState(null)
  const [enrolled, setEnrolled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [reviews, setReviews] = useState([])
  const [myRating, setMyRating] = useState(0)
  const [myComment, setMyComment] = useState('')
  const [submittingReview, setSubmittingReview] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [recommendations, setRecommendations] = useState([])

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        const { data } = await coursesAPI.getOne(id)
        setCourse(data.course)
        setReviews(data.reviews || [])
        setRecommendations(data.recommendations || [])
        if (isLoggedIn()) {
          const enrollRes = await enrollAPI.check(id)
          setEnrolled(enrollRes.data.enrolled)
        }
      } catch { nav('/') }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [id])

  const handleEnroll = async () => {
    if (!isLoggedIn()) return nav('/login')
    if (course.isFree) {
      setEnrolling(true)
      try {
        await enrollAPI.enroll(id)
        setEnrolled(true)
        toast.success('Enrolled!', `You are now enrolled in ${course.title}`)
      } catch (err) {
        toast.error('Error', err.response?.data?.message || 'Could not enroll')
      } finally { setEnrolling(false) }
    } else {
      setShowCheckout(true)
    }
  }

  const handleReview = async e => {
    e.preventDefault()
    if (!myRating) return toast.error('Rating required', 'Please select a star rating')
    setSubmittingReview(true)
    try {
      await reviewAPI.add({ courseId: id, rating: myRating, comment: myComment })
      toast.success('Review added!', 'Thanks for your feedback')
      const { data } = await coursesAPI.getOne(id)
      setReviews(data.reviews || [])
      setCourse(data.course)
      setMyRating(0); setMyComment('')
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not add review')
    } finally { setSubmittingReview(false) }
  }

  if (loading) return <Spinner fullPage />
  if (!course) return null

  return (
    <div className="page-enter">
      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(180deg, var(--bg-elevated) 0%, var(--bg-base) 100%)',
        borderBottom: '1px solid var(--border)',
        padding: '3rem 0'
      }}>
        <div className="container-xl">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
                <span className="badge-cat">{course.category}</span>
                <span className={`badge-level ${course.level?.toLowerCase()}`}>{course.level}</span>
                {course.isFree && <span className="badge-free">FREE</span>}
              </div>
              <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', letterSpacing: '-0.5px', marginBottom: '1rem' }}>{course.title}</h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem' }}>{course.description}</p>

              <div className="d-flex align-items-center gap-4 flex-wrap">
                <div className="d-flex align-items-center gap-2">
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>
                    {course.instructor?.name?.[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{course.instructor?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Instructor</div>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <StarRating rating={course.rating} size={14} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({course.totalRatings || 0} ratings)</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}><i className="bi bi-play-circle me-1" />{course.duration}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}><i className="bi bi-book me-1" />{course.lessons?.length} lessons</span>
                </div>
              </div>
            </div>

            <div className="col-lg-5 mt-4 mt-lg-0">
              <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-card)'
              }}>
                <div style={{ aspectRatio: '16/9', overflow: 'hidden' }}>
                  <img src={course.thumbnail} alt={course.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ padding: '1.5rem' }}>
                  {!course.isFree && (
                    <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>
                      ₹{course.price}
                    </div>
                  )}
                  {enrolled ? (
                    <Link to={`/player/${course._id}`} className="btn-edu-primary d-block text-center" style={{ padding: '0.85rem', fontSize: '1rem', textDecoration: 'none', justifyContent: 'center' }}>
                      <i className="bi bi-play-circle me-2" />Continue Learning
                    </Link>
                  ) : (
                    <button className="btn-edu-primary w-100" style={{ padding: '0.85rem', fontSize: '1rem', justifyContent: 'center' }} onClick={handleEnroll} disabled={enrolling}>
                      {enrolling ? <><span className="spinner-border spinner-border-sm me-2" />Processing...</> :
                        course.isFree ? '🎓 Enroll Free' : `Buy Now — ₹${course.price}`}
                    </button>
                  )}

                  <div style={{ marginTop: '1.25rem' }}>
                    {[
                      ['bi-clock', `${course.duration} total`],
                      ['bi-book', `${course.lessons?.length} lessons`],
                      ['bi-infinity', 'Full lifetime access'],
                      ['bi-phone', 'Access on mobile & desktop'],
                      ['bi-award', 'Certificate of completion'],
                    ].map(([icon, text]) => (
                      <div key={icon} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <i className={`bi ${icon}`} style={{ color: 'var(--accent)', width: 16 }} />
                        {text}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-xl py-5">
        <div className="row g-5">
          <div className="col-lg-8">
            {/* Lessons */}
            <div style={{ marginBottom: '3rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', marginBottom: '1.25rem' }}>Course Content</h3>
              <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                {course.lessons?.map((lesson, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '0.875rem 1.25rem',
                    borderBottom: i < course.lessons.length - 1 ? '1px solid var(--border)' : 'none',
                    fontSize: '0.875rem'
                  }}>
                    <span style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'var(--accent-soft)', color: 'var(--accent)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.75rem', fontWeight: 700, flexShrink: 0
                    }}>{i + 1}</span>
                    <i className="bi bi-play-circle" style={{ color: 'var(--text-muted)' }} />
                    <span style={{ flex: 1 }}>{lesson.title}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{lesson.duration}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-display)', marginBottom: '1.25rem' }}>
                Reviews <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>({reviews.length})</span>
              </h3>

              {enrolled && (
                <form onSubmit={handleReview} style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem',
                  marginBottom: '1.5rem'
                }}>
                  <h6 style={{ marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>Write a Review</h6>
                  <div className="mb-3">
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>Your Rating</label>
                    <StarRating rating={myRating} size={24} interactive onChange={setMyRating} />
                  </div>
                  <div className="mb-3">
                    <textarea
                      className="edu-input"
                      rows={3}
                      placeholder="Share your experience with this course..."
                      value={myComment}
                      onChange={e => setMyComment(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-edu-primary" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}

              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reviews yet. Be the first!</p>
              ) : reviews.map(r => (
                <div key={r._id} className="review-card">
                  <div className="d-flex align-items-center gap-3 mb-2">
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff' }}>
                      {r.user?.name?.[0]}
                    </div>
                    <div>
                      <div className="review-author">{r.user?.name}</div>
                      <StarRating rating={r.rating} size={11} />
                    </div>
                    <span className="review-date ms-auto">{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="col-lg-4">
            {recommendations.length > 0 && (
              <div>
                <h5 style={{ fontFamily: 'var(--font-display)', marginBottom: '1.25rem' }}>You might also like</h5>
                {recommendations.map(r => (
                  <Link key={r._id} to={`/course/${r._id}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', gap: 12,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.875rem',
                      marginBottom: '0.875rem',
                      transition: 'var(--transition)'
                    }} className="edu-card-hover">
                      <img src={r.thumbnail} alt={r.title} style={{ width: 72, height: 54, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: 4 }}>{r.title}</div>
                        <StarRating rating={r.rating} size={10} />
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: 4, fontWeight: 700 }}>
                          {r.isFree ? 'FREE' : `₹${r.price}`}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <CheckoutModal
          course={course}
          onClose={() => setShowCheckout(false)}
          onSuccess={() => {
            setEnrolled(true)
            setShowCheckout(false)
            toast.success('Payment successful!', 'You are now enrolled')
          }}
        />
      )}
    </div>
  )
}

function CheckoutModal({ course, onClose, onSuccess }) {
  const [method, setMethod] = useState('card')
  const [form, setForm] = useState({ cardNumber: '', expiry: '', cvv: '', upiId: '' })
  const [loading, setLoading] = useState(false)
  const { toast } = useUIStore()

  const handlePay = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await paymentAPI.checkout({
        courseId: course._id,
        method,
        amount: course.price,
        ...(method === 'card' ? { cardNumber: form.cardNumber, expiry: form.expiry, cvv: form.cvv } : {}),
        ...(method === 'upi' ? { upiId: form.upiId } : {}),
      })
      onSuccess()
    } catch (err) {
      toast.error('Payment failed', err.response?.data?.message || 'Please try again')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9998, padding: '1rem',
      backdropFilter: 'blur(4px)'
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-xl)',
        padding: '2rem',
        width: '100%',
        maxWidth: 440,
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>Complete Payment</h5>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>×</button>
        </div>

        <div style={{ background: 'var(--accent-soft)', borderRadius: 'var(--radius-sm)', padding: '0.875rem 1rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{course.title}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--accent)' }}>₹{course.price}</div>
        </div>

        <div className="d-flex gap-2 mb-4">
          {['card', 'upi', 'netbanking', 'wallet'].map(m => (
            <button key={m} type="button"
              onClick={() => setMethod(m)}
              style={{
                flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 600,
                border: `1.5px solid ${method === m ? 'var(--accent)' : 'var(--border-strong)'}`,
                background: method === m ? 'var(--accent-soft)' : 'transparent',
                color: method === m ? 'var(--accent)' : 'var(--text-muted)',
                cursor: 'pointer', textTransform: 'capitalize', transition: 'var(--transition)'
              }}
            >{m === 'netbanking' ? 'Net Banking' : m.toUpperCase()}</button>
          ))}
        </div>

        <form onSubmit={handlePay}>
          {method === 'card' && (
            <>
              <div className="mb-3">
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Card Number</label>
                <input className="edu-input" placeholder="1234 5678 9012 3456" maxLength={19}
                  value={form.cardNumber} onChange={e => setForm(f => ({ ...f, cardNumber: e.target.value }))} required />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>Expiry</label>
                  <input className="edu-input" placeholder="MM/YY" maxLength={5}
                    value={form.expiry} onChange={e => setForm(f => ({ ...f, expiry: e.target.value }))} required />
                </div>
                <div className="col-6">
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>CVV</label>
                  <input className="edu-input" placeholder="•••" maxLength={3} type="password"
                    value={form.cvv} onChange={e => setForm(f => ({ ...f, cvv: e.target.value }))} required />
                </div>
              </div>
            </>
          )}
          {method === 'upi' && (
            <div className="mb-4">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block' }}>UPI ID</label>
              <input className="edu-input" placeholder="yourname@upi"
                value={form.upiId} onChange={e => setForm(f => ({ ...f, upiId: e.target.value }))} required />
            </div>
          )}
          {method === 'netbanking' && (
            <div className="mb-4" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
              <i className="bi bi-bank" style={{ fontSize: 32, display: 'block', marginBottom: 8 }} />
              You will be redirected to your bank's portal
            </div>
          )}
          {method === 'wallet' && (
            <div className="mb-4" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
              <i className="bi bi-wallet2" style={{ fontSize: 32, display: 'block', marginBottom: 8 }} />
              Pay using Paytm / PhonePe / Google Pay
            </div>
          )}

          <button type="submit" className="btn-edu-primary w-100" style={{ justifyContent: 'center', padding: '0.85rem' }} disabled={loading}>
            {loading ? <><span className="spinner-border spinner-border-sm me-2" />Processing...</> : `Pay ₹${course.price}`}
          </button>
        </form>
      </div>
    </div>
  )
}
