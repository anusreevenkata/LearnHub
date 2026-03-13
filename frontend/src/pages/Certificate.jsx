import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { certAPI } from '../services/api'
import Spinner from '../components/Spinner'
import useUIStore from '../store/uiStore'
import useAuthStore from '../store/authStore'

export default function Certificate() {
  const { courseId } = useParams()
  const { toast } = useUIStore()
  const { user } = useAuthStore()
  const [cert, setCert] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    certAPI.get(courseId)
      .then(r => setCert(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [courseId])

  const downloadCertificate = async () => {
    setDownloading(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const W = 297; const H = 210

      // Background
      doc.setFillColor(10, 11, 15)
      doc.rect(0, 0, W, H, 'F')

      // Outer border
      doc.setDrawColor(108, 99, 255)
      doc.setLineWidth(1.5)
      doc.rect(10, 10, W - 20, H - 20)

      // Inner border
      doc.setDrawColor(108, 99, 255, 0.4)
      doc.setLineWidth(0.5)
      doc.rect(14, 14, W - 28, H - 28)

      // Header accent line
      doc.setDrawColor(108, 99, 255)
      doc.setLineWidth(0.8)
      doc.line(40, 38, W - 40, 38)

      // Logo/Brand
      doc.setFontSize(28)
      doc.setTextColor(108, 99, 255)
      doc.setFont('helvetica', 'bold')
      doc.text('⚡ EduVerse', W / 2, 30, { align: 'center' })

      // Title
      doc.setFontSize(13)
      doc.setTextColor(160, 168, 192)
      doc.setFont('helvetica', 'normal')
      doc.text('CERTIFICATE OF COMPLETION', W / 2, 48, { align: 'center' })

      // Certifies that
      doc.setFontSize(12)
      doc.setTextColor(160, 168, 192)
      doc.text('This is to certify that', W / 2, 70, { align: 'center' })

      // Student name
      doc.setFontSize(34)
      doc.setTextColor(240, 242, 248)
      doc.setFont('helvetica', 'bold')
      doc.text(cert.user?.name || user?.name, W / 2, 88, { align: 'center' })

      // Has completed
      doc.setFontSize(12)
      doc.setTextColor(160, 168, 192)
      doc.setFont('helvetica', 'normal')
      doc.text('has successfully completed the course', W / 2, 100, { align: 'center' })

      // Course name
      doc.setFontSize(20)
      doc.setTextColor(108, 99, 255)
      doc.setFont('helvetica', 'bold')
      const courseName = cert.course?.title
      if (courseName && courseName.length > 50) {
        const lines = doc.splitTextToSize(courseName, W - 80)
        doc.text(lines, W / 2, 114, { align: 'center' })
      } else {
        doc.text(courseName || 'Course', W / 2, 114, { align: 'center' })
      }

      // Bottom accent line
      doc.setDrawColor(108, 99, 255)
      doc.setLineWidth(0.5)
      doc.line(40, 140, W - 40, 140)

      // Footer info
      const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      doc.setFontSize(10)
      doc.setTextColor(99, 107, 133)
      doc.setFont('helvetica', 'normal')
      doc.text(`Certificate ID: ${cert.certId}`, 40, 155)
      doc.text(`Issue Date: ${issuedDate}`, 40, 163)
      doc.text('EduVerse — Learn Without Limits', W - 40, 155, { align: 'right' })
      doc.text('www.eduverse.com', W - 40, 163, { align: 'right' })

      // Decorative corner elements
      doc.setDrawColor(108, 99, 255)
      doc.setLineWidth(0.8)
      // TL
      doc.line(20, 20, 45, 20); doc.line(20, 20, 20, 45)
      // TR
      doc.line(W - 45, 20, W - 20, 20); doc.line(W - 20, 20, W - 20, 45)
      // BL
      doc.line(20, H - 45, 20, H - 20); doc.line(20, H - 20, 45, H - 20)
      // BR
      doc.line(W - 20, H - 45, W - 20, H - 20); doc.line(W - 45, H - 20, W - 20, H - 20)

      doc.save(`eduverse-certificate-${cert.certId}.pdf`)
      toast.success('Downloaded!', 'Your certificate has been saved')
    } catch (err) {
      console.error(err)
      toast.error('Download failed', 'Could not generate PDF')
    } finally { setDownloading(false) }
  }

  if (loading) return <Spinner fullPage />

  if (!cert) return (
    <div className="container-xl py-5 page-enter" style={{ textAlign: 'center' }}>
      <div style={{ padding: '5rem 2rem', color: 'var(--text-muted)' }}>
        <i className="bi bi-award" style={{ fontSize: 56, display: 'block', marginBottom: '1rem' }} />
        <h4 style={{ fontFamily: 'var(--font-display)' }}>Certificate Not Available</h4>
        <p>Complete all lessons to unlock your certificate</p>
        <Link to={`/player/${courseId}`} className="btn-edu-primary" style={{ textDecoration: 'none' }}>Continue Learning</Link>
      </div>
    </div>
  )

  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="container-xl py-5 page-enter" style={{ maxWidth: 800 }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span className="section-label">Achievement Unlocked</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', letterSpacing: '-0.5px' }}>Your Certificate</h2>
      </div>

      {/* Certificate Preview */}
      <div className="cert-preview" style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', fontSize: '0.8rem' }}>⚡ EduVerse</div>
        <div style={{ borderTop: '1px solid rgba(108,99,255,0.3)', margin: '1rem 0' }} />
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '1.5rem' }}>Certificate of Completion</div>
        <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>This is to certify that</div>
        <div style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '1rem' }}>
          {cert.user?.name || user?.name}
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>has successfully completed</div>
        <div style={{ fontSize: 'clamp(1rem, 2.5vw, 1.5rem)', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--accent)', marginBottom: '2rem', lineHeight: 1.3 }}>
          {cert.course?.title}
        </div>
        <div style={{ borderTop: '1px solid rgba(108,99,255,0.3)', margin: '1rem 0', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Certificate ID</div>
            <div style={{ fontSize: '0.8rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{cert.certId}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Issued On</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{issuedDate}</div>
          </div>
        </div>
      </div>

      <div className="d-flex gap-3 justify-content-center flex-wrap">
        <button className="btn-edu-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }} onClick={downloadCertificate} disabled={downloading}>
          {downloading
            ? <><span className="spinner-border spinner-border-sm me-2" />Generating PDF...</>
            : <><i className="bi bi-download me-2" />Download Certificate</>
          }
        </button>
        <Link to="/my-courses" className="btn-edu-ghost" style={{ textDecoration: 'none', padding: '0.8rem 1.5rem' }}>
          <i className="bi bi-journal-bookmark me-2" />My Courses
        </Link>
        <Link to="/" className="btn-edu-ghost" style={{ textDecoration: 'none', padding: '0.8rem 1.5rem' }}>
          Browse More Courses
        </Link>
      </div>
    </div>
  )
}
