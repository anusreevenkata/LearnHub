const r = require('express').Router();
const { addReview, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
r.post('/', protect, addReview);
r.delete('/:id', protect, deleteReview);
module.exports = r;
