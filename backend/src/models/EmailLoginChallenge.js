const mongoose = require('mongoose');

const EmailLoginChallengeSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  codeHash: { type: String, required: true, select: false },
  mode: { type: String, enum: ['login', 'signup'], default: 'login' },
  termsAccepted: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  requestedAt: { type: Date, required: true },
  sendCount: { type: Number, default: 1 },
  sendWindowStartedAt: { type: Date, required: true }
}, { versionKey: false, timestamps: true });

EmailLoginChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('EmailLoginChallenge', EmailLoginChallengeSchema);
