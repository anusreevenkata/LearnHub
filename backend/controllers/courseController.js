const Course = require('../models/Course');
const Review = require('../models/Review');

exports.getCourses = async (req, res) => {
  try {
    const { search, category, level, page=1, limit=9, sort='newest' } = req.query;
    const f = { isPublished:true };
    if (search)   f.$text = { $search:search };
    if (category) f.category = category;
    if (level)    f.level = level;

    const sortMap = { newest:{createdAt:-1}, popular:{enrolledCount:-1}, rating:{rating:-1}, 'price-low':{price:1}, 'price-high':{price:-1} };
    const s = sortMap[sort] || { createdAt:-1 };

    const skip = (page-1)*limit;
    const [courses, total] = await Promise.all([
      Course.find(f).sort(s).skip(skip).limit(Number(limit)),
      Course.countDocuments(f)
    ]);
    res.json({ courses, total, page:Number(page), pages:Math.ceil(total/limit) });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.getCourse = async (req, res) => {
  try {
    const course  = await Course.findById(req.params.id).populate('instructor','name email');
    if (!course) return res.status(404).json({ message:'Course not found' });
    const reviews = await Review.find({ course:course._id }).populate('user','name avatar').sort({ createdAt:-1 });
    // recommendations
    const recs = await Course.find({ category:course.category, _id:{ $ne:course._id }, isPublished:true }).limit(4);
    res.json({ course, reviews, recommendations:recs });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.createCourse = async (req, res) => {
  try {
    const c = await Course.create({ ...req.body, instructor:req.user._id, instructorName:req.user.name });
    res.status(201).json(c);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.updateCourse = async (req, res) => {
  try {
    const c = await Course.findById(req.params.id);
    if (!c) return res.status(404).json({ message:'Not found' });
    if (c.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message:'Not authorised' });
    const u = await Course.findByIdAndUpdate(req.params.id, req.body, { new:true });
    res.json(u);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.deleteCourse = async (req, res) => {
  try {
    const c = await Course.findById(req.params.id);
    if (!c) return res.status(404).json({ message:'Not found' });
    if (c.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message:'Not authorised' });
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message:'Deleted' });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor:req.user._id });
    res.json(courses);
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.getCategories = async (req, res) => {
  const cats = await Course.distinct('category');
  res.json(cats);
};
