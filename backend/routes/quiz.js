const r = require('express').Router();
const c = require('../controllers/quizController');
const { protect, instructor } = require('../middleware/auth');
r.get('/:courseId',       protect, c.getQuiz);
r.get('/result/:courseId',protect, c.getMyResult);
r.post('/submit',         protect, c.submitQuiz);
r.post('/',               protect, instructor, c.createQuiz);
module.exports = r;
