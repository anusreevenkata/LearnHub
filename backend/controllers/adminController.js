const User       = require('../models/User');
const Course     = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Payment    = require('../models/Payment');
const Review     = require('../models/Review');

exports.getAnalytics = async (req, res) => {
  try {
    const [users,courses,enrollments,payments,reviews] = await Promise.all([
      User.countDocuments(), Course.countDocuments(), Enrollment.countDocuments(),
      Payment.find({ status:'success' }), Review.countDocuments()
    ]);
    const revenue = payments.reduce((s,p)=>s+p.amount,0);
    const topCourses = await Course.find().sort({ enrolledCount:-1 }).limit(5).select('title enrolledCount rating');
    res.json({ users,courses,enrollments,revenue,reviews,topCourses });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt:-1 });
    res.json(users);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message:'User deleted' });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.changeRole = async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.params.id, { role:req.body.role }, { new:true });
    res.json(u);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.adminDeleteCourse = async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message:'Course deleted by admin' });
  } catch(e){ res.status(500).json({ message:e.message }); }
};
