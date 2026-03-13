const r = require('express').Router();
const { checkout, history } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
r.post('/checkout', protect, checkout);
r.get('/history',   protect, history);
module.exports = r;
