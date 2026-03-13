const r = require('express').Router();
const c = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');
r.get('/analytics',         protect, admin, c.getAnalytics);
r.get('/users',             protect, admin, c.getUsers);
r.delete('/users/:id',      protect, admin, c.deleteUser);
r.patch('/users/:id/role',  protect, admin, c.changeRole);
r.delete('/courses/:id',    protect, admin, c.adminDeleteCourse);
module.exports = r;
