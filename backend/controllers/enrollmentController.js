const Enrollment = require('../models/Enrollment');
const Course     = require('../models/Course');
const User       = require('../models/User');

exports.enrollFree = async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message:'Course not found' });
    if (!course.isFree && course.price > 0)
      return res.status(400).json({ message:'Paid course — use checkout' });
    const ex = await Enrollment.findOne({ user:req.user._id, course:courseId });
    if (ex) return res.json({ message:'Already enrolled', enrollment:ex });
    const e = await Enrollment.create({ user:req.user._id, course:courseId });
    await Course.findByIdAndUpdate(courseId, { $inc:{ enrolledCount:1 }});
    // push notification
    await User.findByIdAndUpdate(req.user._id, { $push:{ notifications:{ message:`Enrolled in "${course.title}"`, type:'success' }}});
    res.status(201).json({ message:'Enrolled!', enrollment:e });
  } catch(err){ res.status(500).json({ message:err.message }); }
};

exports.getMyCourses = async (req, res) => {
  try {
    const e = await Enrollment.find({ user:req.user._id }).populate('course').sort({ enrolledAt:-1 });
    res.json(e);
  } catch(err){ res.status(500).json({ message:err.message }); }
};

exports.updateProgress = async (req, res) => {
  try {
    const { courseId, lessonIndex } = req.body;
    const e = await Enrollment.findOne({ user:req.user._id, course:courseId });
    if (!e) return res.status(404).json({ message:'Not enrolled' });
    if (!e.progress.includes(lessonIndex)) e.progress.push(lessonIndex);
    const course = await Course.findById(courseId);
    if (course && e.progress.length >= course.lessons.length && !e.completedAt) {
      e.completedAt = new Date();
      await User.findByIdAndUpdate(req.user._id, { $push:{ notifications:{ message:`You completed "${course.title}"! Download your certificate.`, type:'certificate' }}});
    }
    await e.save();
    res.json({ progress:e.progress, completedAt:e.completedAt });
  } catch(err){ res.status(500).json({ message:err.message }); }
};

exports.checkEnrollment = async (req, res) => {
  try {
    const e = await Enrollment.findOne({ user:req.user._id, course:req.params.courseId });
    res.json({ enrolled:!!e, progress:e?.progress||[], completedAt:e?.completedAt||null });
  } catch(err){ res.status(500).json({ message:err.message }); }
};

exports.getEnrolledStudents = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ course:req.params.courseId }).populate('user','name email');
    res.json(enrollments);
  } catch(err){ res.status(500).json({ message:err.message }); }
};
