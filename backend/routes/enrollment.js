const r = require('express').Router();
const c = require('../controllers/enrollmentController');
const { protect } = require('../middleware/auth');
r.post('/',                   protect, c.enrollFree);
r.get('/mycourses',           protect, c.getMyCourses);
r.post('/progress',           protect, c.updateProgress);
r.get('/check/:courseId',     protect, c.checkEnrollment);
r.get('/students/:courseId',  protect, c.getEnrolledStudents);
module.exports = r;
