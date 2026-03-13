const r = require('express').Router();
const { getCertificate } = require('../controllers/certificateController');
const { protect } = require('../middleware/auth');
r.get('/:courseId', protect, getCertificate);
module.exports = r;
