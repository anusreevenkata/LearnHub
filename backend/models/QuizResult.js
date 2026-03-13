const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user:      { type:mongoose.Schema.Types.ObjectId, ref:'User' },
  quiz:      { type:mongoose.Schema.Types.ObjectId, ref:'Quiz' },
  course:    { type:mongoose.Schema.Types.ObjectId, ref:'Course' },
  score:     Number, total:Number, passed:Boolean, answers:[Number],
  createdAt: { type:Date, default:Date.now }
});
module.exports = mongoose.model('QuizResult',s);
