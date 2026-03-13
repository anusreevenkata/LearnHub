import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { quizAPI } from '../services/api'
import Spinner from '../components/Spinner'
import useUIStore from '../store/uiStore'

export default function Quiz() {
  const { courseId } = useParams()
  const { toast } = useUIStore()
  const [quiz, setQuiz] = useState(null)
  const [prevResult, setPrevResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [showExplanations, setShowExplanations] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const [quizRes, resultRes] = await Promise.allSettled([
          quizAPI.get(courseId),
          quizAPI.result(courseId)
        ])
        if (quizRes.status === 'fulfilled') setQuiz(quizRes.value.data)
        if (resultRes.status === 'fulfilled') setPrevResult(resultRes.value.data)
      } catch {}
      setLoading(false)
    }
    fetch()
  }, [courseId])

  const selectAnswer = optIdx => {
    if (submitted) return
    setAnswers(a => ({ ...a, [current]: optIdx }))
  }

  const handleSubmit = async () => {
    const answerArr = quiz.questions.map((_, i) => answers[i] ?? -1)
    if (answerArr.some(a => a === -1)) {
      return toast.error('Incomplete', 'Please answer all questions before submitting')
    }
    setSubmitting(true)
    try {
      const { data } = await quizAPI.submit({ quizId: quiz._id, courseId, answers: answerArr })
      setResult(data)
      setSubmitted(true)
    } catch (err) {
      toast.error('Error', err.response?.data?.message || 'Could not submit quiz')
    } finally { setSubmitting(false) }
  }

  if (loading) return <Spinner fullPage />

  if (!quiz) return (
    <div className="container-xl py-5 page-enter" style={{ textAlign: 'center' }}>
      <div style={{ padding: '5rem 2rem', color: 'var(--text-muted)' }}>
        <i className="bi bi-question-circle" style={{ fontSize: 56, display: 'block', marginBottom: '1rem' }} />
        <h4 style={{ fontFamily: 'var(--font-display)' }}>No quiz available</h4>
        <p>This course doesn't have a quiz yet</p>
        <Link to={`/player/${courseId}`} className="btn-edu-primary" style={{ textDecoration: 'none' }}>Back to Course</Link>
      </div>
    </div>
  )

  // Results screen
  if (submitted && result) {
    const pct = Math.round((result.score / result.total) * 100)
    return (
      <div className="container-xl py-5 page-enter" style={{ maxWidth: 700 }}>
        <div style={{
          background: 'var(--bg-card)',
          border: `2px solid ${result.passed ? 'var(--accent-3)' : 'var(--accent-2)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: '3rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <div style={{ fontSize: 56, marginBottom: '1rem' }}>{result.passed ? '🎉' : '😔'}</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem' }}>
            {result.passed ? 'Quiz Passed!' : 'Quiz Failed'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            {result.passed
              ? `Excellent work! You scored ${pct}% — above the ${quiz.passMark}% pass mark.`
              : `You scored ${pct}% — the pass mark is ${quiz.passMark}%. Keep practicing!`
            }
          </p>
          <div style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: 8,
            background: result.passed ? 'rgba(67,233,123,0.1)' : 'rgba(255,107,107,0.1)',
            padding: '1rem 2.5rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '2rem'
          }}>
            <span style={{ fontSize: '3rem', fontFamily: 'var(--font-display)', fontWeight: 800, color: result.passed ? 'var(--accent-3)' : 'var(--accent-2)' }}>
              {result.score}
            </span>
            <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>/ {result.total}</span>
          </div>

          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Link to={`/player/${courseId}`} className="btn-edu-ghost" style={{ textDecoration: 'none' }}>
              <i className="bi bi-arrow-left me-2" />Back to Course
            </Link>
            {result.passed && (
              <Link to={`/certificate/${courseId}`} className="btn-edu-primary" style={{ textDecoration: 'none' }}>
                <i className="bi bi-award me-2" />Get Certificate
              </Link>
            )}
            <button className="btn-edu-outline" onClick={() => setShowExplanations(!showExplanations)}>
              {showExplanations ? 'Hide' : 'Show'} Explanations
            </button>
          </div>
        </div>

        {showExplanations && (
          <div>
            {quiz.questions.map((q, i) => {
              const userAns = answers[i]
              const correct = q.correct === userAns
              return (
                <div key={i} style={{
                  background: 'var(--bg-card)',
                  border: `1px solid ${correct ? 'rgba(67,233,123,0.3)' : 'rgba(255,107,107,0.3)'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: '1rem' }}>
                    <span style={{ fontSize: 18 }}>{correct ? '✅' : '❌'}</span>
                    <div style={{ fontWeight: 600, lineHeight: 1.4 }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Q{i + 1}. </span>
                      {q.question}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {q.options.map((opt, j) => (
                      <div key={j} style={{
                        padding: '0.625rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.875rem',
                        background: j === q.correct
                          ? 'rgba(67,233,123,0.1)'
                          : j === userAns && !correct
                            ? 'rgba(255,107,107,0.1)'
                            : 'var(--bg-elevated)',
                        border: `1px solid ${j === q.correct ? 'rgba(67,233,123,0.4)' : j === userAns && !correct ? 'rgba(255,107,107,0.4)' : 'var(--border)'}`,
                        color: j === q.correct ? 'var(--accent-3)' : j === userAns && !correct ? 'var(--accent-2)' : 'var(--text-secondary)'
                      }}>{opt}</div>
                    ))}
                  </div>
                  {q.explanation && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.625rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)' }}>
                      💡 {q.explanation}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  const question = quiz.questions[current]
  const totalQ = quiz.questions.length
  const answered = Object.keys(answers).length

  return (
    <div className="container-xl py-5 page-enter" style={{ maxWidth: 700 }}>
      {/* Previous result banner */}
      {prevResult && (
        <div style={{
          background: prevResult.passed ? 'rgba(67,233,123,0.1)' : 'rgba(255,193,7,0.1)',
          border: `1px solid ${prevResult.passed ? 'rgba(67,233,123,0.3)' : 'rgba(255,193,7,0.3)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem 1.25rem',
          marginBottom: '1.5rem',
          fontSize: '0.85rem',
          color: prevResult.passed ? 'var(--accent-3)' : '#ffc107',
          display: 'flex', alignItems: 'center', gap: 8
        }}>
          <i className={`bi bi-${prevResult.passed ? 'check-circle-fill' : 'exclamation-circle'}`} />
          Previous attempt: {prevResult.score}/{prevResult.total} — {prevResult.passed ? 'Passed' : 'Failed'}
        </div>
      )}

      {/* Quiz header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 4 }}>{quiz.title}</h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Pass mark: {quiz.passMark}%</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{answered}/{totalQ} answered</div>
        </div>
      </div>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: 6, marginBottom: '2rem', flexWrap: 'wrap' }}>
        {quiz.questions.map((_, i) => (
          <button key={i}
            onClick={() => setCurrent(i)}
            style={{
              width: 32, height: 32, borderRadius: '50%',
              border: `2px solid ${i === current ? 'var(--accent)' : answers[i] !== undefined ? 'var(--accent-3)' : 'var(--border-strong)'}`,
              background: i === current ? 'var(--accent)' : answers[i] !== undefined ? 'rgba(67,233,123,0.15)' : 'transparent',
              color: i === current ? '#fff' : answers[i] !== undefined ? 'var(--accent-3)' : 'var(--text-muted)',
              fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', transition: 'var(--transition)'
            }}
          >{i + 1}</button>
        ))}
      </div>

      {/* Question */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-xl)',
        padding: '2rem',
        marginBottom: '1.5rem'
      }}>
        <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '1rem' }}>
          Question {current + 1} of {totalQ}
        </div>
        <h5 style={{ fontFamily: 'var(--font-display)', lineHeight: 1.5, marginBottom: '1.75rem' }}>{question.question}</h5>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {question.options.map((opt, i) => (
            <div
              key={i}
              className={`quiz-option ${answers[current] === i ? 'selected' : ''}`}
              onClick={() => selectAnswer(i)}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                border: `2px solid ${answers[current] === i ? 'var(--accent)' : 'var(--border-strong)'}`,
                background: answers[current] === i ? 'var(--accent)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                color: answers[current] === i ? '#fff' : 'var(--text-muted)',
                fontSize: '0.75rem', fontWeight: 700, transition: 'var(--transition)'
              }}>
                {String.fromCharCode(65 + i)}
              </div>
              <span style={{ fontSize: '0.9rem' }}>{opt}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="d-flex justify-content-between align-items-center">
        <button
          className="btn-edu-ghost"
          onClick={() => setCurrent(c => Math.max(0, c - 1))}
          disabled={current === 0}
        ><i className="bi bi-chevron-left me-1" />Previous</button>

        {current < totalQ - 1 ? (
          <button
            className="btn-edu-primary"
            onClick={() => setCurrent(c => Math.min(totalQ - 1, c + 1))}
          >Next <i className="bi bi-chevron-right ms-1" /></button>
        ) : (
          <button
            className="btn-edu-primary"
            onClick={handleSubmit}
            disabled={submitting || answered < totalQ}
            style={{ background: answered < totalQ ? undefined : 'var(--accent-3)', borderColor: 'var(--accent-3)' }}
          >
            {submitting ? <><span className="spinner-border spinner-border-sm me-2" />Submitting...</> : 'Submit Quiz ✓'}
          </button>
        )}
      </div>
    </div>
  )
}
