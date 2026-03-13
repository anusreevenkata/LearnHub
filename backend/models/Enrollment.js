const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user:        { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  course:      { type:mongoose.Schema.Types.ObjectId, ref:'Course', required:true },
  progress:    { type:[Number], default:[] },
  completedAt: Date,
  enrolledAt:  { type:Date, default:Date.now },
  paymentId:   { type:String, default:'' },
  amountPaid:  { type:Number, default:0 }
});
s.index({ user:1, course:1 }, { unique:true });
module.exports = mongoose.model('Enrollment', s);
