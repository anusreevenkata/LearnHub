const mongoose = require('mongoose');
const qSchema = new mongoose.Schema({
  question:    { type:String, required:true },
  options:     [String],
  correct:     Number,
  explanation: { type:String, default:'' }
});
const s = new mongoose.Schema({
  course:    { type:mongoose.Schema.Types.ObjectId, ref:'Course', required:true },
  title:     String,
  passMark:  { type:Number, default:60 },
  questions: [qSchema],
  createdAt: { type:Date, default:Date.now }
});
module.exports = mongoose.model('Quiz', s);
