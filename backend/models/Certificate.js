const mongoose = require('mongoose');
const { v4:uuidv4 } = require('uuid');
const s = new mongoose.Schema({
  user:     { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  course:   { type:mongoose.Schema.Types.ObjectId, ref:'Course', required:true },
  certId:   { type:String, default:()=>uuidv4(), unique:true },
  issuedAt: { type:Date, default:Date.now }
});
module.exports = mongoose.model('Certificate',s);
