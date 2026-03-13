const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title:    { type:String, required:true },
  duration: { type:String, default:'' },
  videoUrl: { type:String, default:'' },
  order:    { type:Number, default:0 },
  isFree:   { type:Boolean, default:false }
});

const courseSchema = new mongoose.Schema({
  title:          { type:String, required:true, trim:true },
  instructor:     { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  instructorName: { type:String, default:'' },
  description:    { type:String, required:true },
  category:       { type:String, required:true },
  level:          { type:String, enum:['Beginner','Intermediate','Advanced'], default:'Beginner' },
  duration:       { type:String, default:'' },
  price:          { type:Number, default:0 },
  isFree:         { type:Boolean, default:false },
  thumbnail:      { type:String, default:'' },
  rating:         { type:Number, default:0 },
  totalRatings:   { type:Number, default:0 },
  enrolledCount:  { type:Number, default:0 },
  lessons:        [lessonSchema],
  tags:           [String],
  isPublished:    { type:Boolean, default:true },
  createdAt:      { type:Date, default:Date.now }
});

courseSchema.index({ title:'text', description:'text' });

module.exports = mongoose.model('Course', courseSchema);
