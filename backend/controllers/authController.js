const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const sign = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ message:'Email already in use' });
    const safe = ['student','instructor'].includes(role) ? role : 'student';
    const user = await User.create({ name, email, password, role:safe });
    res.status(201).json({ token:sign(user._id), user:{ _id:user._id, name:user.name, email:user.email, role:user.role }});
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message:'Invalid credentials' });
    res.json({ token:sign(user._id), user:{ _id:user._id, name:user.name, email:user.email, role:user.role }});
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.getMe = (req, res) => res.json(req.user);

exports.getNotifications = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json(user.notifications.reverse());
};

exports.markRead = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $set:{ 'notifications.$[].read':true }});
  res.json({ message:'All marked read' });
};