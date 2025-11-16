const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  imageUrl: { type: String, required: true },
  rate: { type: Number, required: true },
  availableTimes: [{
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  }],
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
