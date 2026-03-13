const jwt  = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer '))
    token = req.headers.authorization.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorised' });
  try {
    const d = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(d.id);
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid' });
  }
};

exports.instructor = (req, res, next) => {
  if (!['instructor','admin'].includes(req.user.role))
    return res.status(403).json({ message: 'Instructor only' });
  next();
};

exports.admin = (req, res, next) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ message: 'Admin only' });
  next();
};
