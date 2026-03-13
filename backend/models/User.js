const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const notifSchema = new mongoose.Schema({
  message:   String,
  type:      { type:String, default:'info' },
  read:      { type:Boolean, default:false },
  createdAt: { type:Date, default:Date.now }
});

const userSchema = new mongoose.Schema({
  name:          { type:String, required:true, trim:true },
  email:         { type:String, required:true, unique:true, lowercase:true, trim:true },
  password:      { type:String, required:true, minlength:6, select:false },
  role:          { type:String, enum:['student','instructor','admin'], default:'student' },
  avatar:        { type:String, default:'' },
  bio:           { type:String, default:'' },
  notifications: [notifSchema],
  createdAt:     { type:Date, default:Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(pw) {
  return bcrypt.compare(pw, this.password);
};

module.exports = mongoose.model('User', userSchema);
