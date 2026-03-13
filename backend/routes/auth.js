const r = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware/auth');
r.post('/signup', c.signup);
r.post('/login',  c.login);
r.get('/me',      protect, c.getMe);
r.get('/notifications', protect, c.getNotifications);
r.post('/notifications/read', protect, c.markRead);
module.exports = r;
