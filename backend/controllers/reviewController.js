const Review     = require('../models/Review');
const Course     = require('../models/Course');
const Enrollment = require('../models/Enrollment');

exports.addReview = async (req, res) => {
  try {
    const { courseId, rating, comment } = req.body;
    if (!await Enrollment.findOne({ user:req.user._id, course:courseId }))
      return res.status(400).json({ message:'Must be enrolled to review' });
    if (await Review.findOne({ user:req.user._id, course:courseId }))
      return res.status(400).json({ message:'Already reviewed' });
    const r = await Review.create({ user:req.user._id, course:courseId, rating, comment });
    const all = await Review.find({ course:courseId });
    const avg = all.reduce((s,rv) => s+rv.rating, 0) / all.length;
    await Course.findByIdAndUpdate(courseId, { rating:Math.round(avg*10)/10, totalRatings:all.length });
    const pop = await r.populate('user','name avatar');
    res.status(201).json(pop);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.deleteReview = async (req, res) => {
  try {
    await Review.findOneAndDelete({ _id:req.params.id, user:req.user._id });
    res.json({ message:'Review deleted' });
  } catch(e){ res.status(500).json({ message:e.message }); }
};
