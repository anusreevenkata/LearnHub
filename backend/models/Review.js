const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user:      { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  course:    { type:mongoose.Schema.Types.ObjectId, ref:'Course', required:true },
  rating:    { type:Number, required:true, min:1, max:5 },
  comment:   { type:String, default:'' },
  createdAt: { type:Date, default:Date.now }
});
s.index({ user:1, course:1 },{ unique:true });
module.exports = mongoose.model('Review',s);
