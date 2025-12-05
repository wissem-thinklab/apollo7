const mongoose = require('mongoose');

const betSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  roundId: { type: Number, required: true },
  roundMongoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Round', default: null }, // Reference to Round document
  panel: { type: Number, required: true },
  amount: { type: Number, required: true },
  autoCashoutAt: { type: Number, default: null },
  active: { type: Boolean, default: true },
  cashedOut: { type: Boolean, default: false },
  cashoutMultiplier: { type: Number, default: 0 },
  win: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
betSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Bet', betSchema);
