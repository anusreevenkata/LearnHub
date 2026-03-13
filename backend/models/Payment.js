const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user:      { type:mongoose.Schema.Types.ObjectId, ref:'User', required:true },
  course:    { type:mongoose.Schema.Types.ObjectId, ref:'Course', required:true },
  txnId:     { type:String, required:true, unique:true },
  amount:    { type:Number, required:true },
  currency:  { type:String, default:'INR' },
  status:    { type:String, enum:['pending','success','failed'], default:'success' },
  method:    { type:String, enum:['card','upi','netbanking','wallet'], default:'card' },
  last4:     { type:String, default:'' },
  upiId:     { type:String, default:'' },
  createdAt: { type:Date, default:Date.now }
});
module.exports = mongoose.model('Payment',s);
