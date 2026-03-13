const { v4:uuidv4 } = require('uuid');
const Payment    = require('../models/Payment');
const Course     = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User       = require('../models/User');

exports.checkout = async (req, res) => {
  try {
    const { courseId, method='card', cardNumber, upiId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message:'Course not found' });

    if (course.isFree || course.price === 0) {
      const ex = await Enrollment.findOne({ user:req.user._id, course:courseId });
      if (ex) return res.json({ message:'Already enrolled', enrolled:true });
      await Enrollment.create({ user:req.user._id, course:courseId });
      await Course.findByIdAndUpdate(courseId, { $inc:{ enrolledCount:1 }});
      return res.json({ message:'Enrolled (free)', enrolled:true });
    }

    if (method === 'card' && (!cardNumber || cardNumber.replace(/\s/g,'').length < 12))
      return res.status(400).json({ message:'Invalid card number' });
    if (method === 'upi' && (!upiId || !upiId.includes('@')))
      return res.status(400).json({ message:'Invalid UPI ID' });

    const ex = await Enrollment.findOne({ user:req.user._id, course:courseId });
    if (ex) return res.json({ message:'Already enrolled', enrolled:true });

    const txnId = `TXN-${uuidv4().split('-')[0].toUpperCase()}-${Date.now()}`;
    const last4  = method === 'card' ? (cardNumber||'').replace(/\s/g,'').slice(-4) : '';

    const pmt = await Payment.create({ user:req.user._id, course:courseId, txnId, amount:course.price, method, last4, upiId:method==='upi'?upiId:'', status:'success' });
    await Enrollment.create({ user:req.user._id, course:courseId, paymentId:txnId, amountPaid:course.price });
    await Course.findByIdAndUpdate(courseId, { $inc:{ enrolledCount:1 }});
    await User.findByIdAndUpdate(req.user._id, { $push:{ notifications:{ message:`Payment ₹${course.price} successful for "${course.title}"`, type:'payment' }}});

    res.status(201).json({ message:'Payment successful!', txnId:pmt.txnId, amount:pmt.amount, enrolled:true });
  } catch(e){ res.status(500).json({ message:e.message }); }
};

exports.history = async (req, res) => {
  try {
    const p = await Payment.find({ user:req.user._id }).populate('course','title thumbnail price').sort({ createdAt:-1 });
    res.json(p);
  } catch(e){ res.status(500).json({ message:e.message }); }
};
