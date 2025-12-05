const mongoose = require('mongoose');

const roundSchema = new mongoose.Schema({
  roundId: { type: Number, required: true },
  crashPoint: { type: Number, required: true },
  encryptedCrashPoint: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['waiting', 'betting', 'in_play', 'crashed'], default: 'waiting' },
});

module.exports = mongoose.model('Round', roundSchema);
