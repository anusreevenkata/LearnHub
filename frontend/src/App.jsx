import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Toast from './components/Toast'
import ProtectedRoute from './routes/ProtectedRoute'
import useUIStore from './store/uiStore'

import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import CourseDetail from './pages/CourseDetail'
import CoursePlayer from './pages/CoursePlayer'
import MyCourses from './pages/MyCourses'
import InstructorDashboard from './pages/InstructorDashboard'
import AdminPanel from './pages/AdminPanel'
import Quiz from './pages/Quiz'
import Certificate from './pages/Certificate'

function Layout({ children, noNav }) {
  return (
    <>
      {!noNav && <Navbar />}
      {children}
    </>
  )
}

export default function App() {
  const { initTheme } = useUIStore()

  useEffect(() => {
    initTheme()
    // Bootstrap JS for dropdowns
    import('bootstrap/dist/js/bootstrap.bundle.min.js')
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/course/:id" element={<Layout><CourseDetail /></Layout>} />

        <Route path="/player/:courseId" element={
          <ProtectedRoute>
            <Layout noNav>
              <CoursePlayer />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/my-courses" element={
          <ProtectedRoute>
            <Layout><MyCourses /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/quiz/:courseId" element={
          <ProtectedRoute>
            <Layout><Quiz /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/certificate/:courseId" element={
          <ProtectedRoute>
            <Layout><Certificate /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/instructor" element={
          <ProtectedRoute role="instructor">
            <Layout><InstructorDashboard /></Layout>
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute role="admin">
            <Layout><AdminPanel /></Layout>
          </ProtectedRoute>
        } />

        <Route path="*" element={
          <Layout>
            <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ fontSize: 64, fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--text-muted)' }}>404</div>
              <div style={{ color: 'var(--text-secondary)' }}>Page not found</div>
              <a href="/" className="btn-edu-primary" style={{ textDecoration: 'none' }}>Go Home</a>
            </div>
          </Layout>
        } />
      </Routes>
      <Toast />
    </BrowserRouter>
  )
}
