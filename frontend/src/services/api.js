import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// Auth
export const authAPI = {
  login: d => api.post('/auth/login', d),
  signup: d => api.post('/auth/signup', d),
  me: () => api.get('/auth/me'),
  notifications: () => api.get('/auth/notifications'),
  markRead: () => api.post('/auth/notifications/read'),
}

// Courses
export const coursesAPI = {
  getAll: params => api.get('/courses', { params }),
  getOne: id => api.get(`/courses/${id}`),
  create: d => api.post('/courses', d),
  update: (id, d) => api.put(`/courses/${id}`, d),
  delete: id => api.delete(`/courses/${id}`),
  mine: () => api.get('/courses/instructor/mine'),
  categories: () => api.get('/courses/categories'),
}

// Enrollment
export const enrollAPI = {
  enroll: courseId => api.post('/enroll', { courseId }),
  myCourses: () => api.get('/enroll/mycourses'),
  updateProgress: (courseId, lessonIndex) => api.post('/enroll/progress', { courseId, lessonIndex }),
  check: courseId => api.get(`/enroll/check/${courseId}`),
  students: courseId => api.get(`/enroll/students/${courseId}`),
}

// Payments
export const paymentAPI = {
  checkout: d => api.post('/payment/checkout', d),
  history: () => api.get('/payment/history'),
}

// Quiz
export const quizAPI = {
  get: courseId => api.get(`/quiz/${courseId}`),
  submit: d => api.post('/quiz/submit', d),
  result: courseId => api.get(`/quiz/result/${courseId}`),
  create: d => api.post('/quiz', d),
}

// Reviews
export const reviewAPI = {
  add: d => api.post('/reviews', d),
  delete: id => api.delete(`/reviews/${id}`),
}

// Certificate
export const certAPI = {
  get: courseId => api.get(`/certificate/${courseId}`),
}

// Admin
export const adminAPI = {
  analytics: () => api.get('/admin/analytics'),
  users: () => api.get('/admin/users'),
  deleteUser: id => api.delete(`/admin/users/${id}`),
  changeRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  deleteCourse: id => api.delete(`/admin/courses/${id}`),
}

export default api
