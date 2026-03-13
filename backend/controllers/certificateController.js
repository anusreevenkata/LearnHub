const Certificate = require('../models/Certificate');
const Enrollment  = require('../models/Enrollment');
const Course      = require('../models/Course');
const User        = require('../models/User');

exports.getCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const e = await Enrollment.findOne({ user:req.user._id, course:courseId });
    if (!e) return res.status(403).json({ message:'Not enrolled' });
    const course = await Course.findById(courseId);
    const pct = course ? Math.round((e.progress.length / course.lessons.length) * 100) : 0;
    if (pct < 100) return res.status(400).json({ message:`Complete all lessons first (${pct}% done)` });
    let cert = await Certificate.findOne({ user:req.user._id, course:courseId });
    if (!cert) {
      cert = await Certificate.create({ user:req.user._id, course:courseId });
      await User.findByIdAndUpdate(req.user._id, { $push:{ notifications:{ message:`Certificate issued for "${course.title}"`, type:'certificate' }}});
    }
    res.json({ certId:cert.certId, issuedAt:cert.issuedAt, course:course.title, user:req.user.name });
  } catch(e){ res.status(500).json({ message:e.message }); }
};
