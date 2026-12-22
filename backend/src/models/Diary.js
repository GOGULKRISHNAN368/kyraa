const mongoose = require('mongoose');
const SlotSchema = new mongoose.Schema({ position: { type: Number, required: true, min: 1, max: 4 }, image: { type: String, required: true }, alt: { type: String, trim: true, maxlength: 180, default: '' } }, { _id: false });
const DiarySchema = new mongoose.Schema({
  slots: { type: [SlotSchema], required: true, validate: (slots) => slots.length === 4 },
  isPublished: { type: Boolean, default: true, index: true },
  isDeleted: { type: Boolean, default: false, index: true },
  order: { type: Number, default: 0 },
  legacySourceId: { type: String, default: null },
  authorName: { type: String, trim: true, maxlength: 100, default: 'Kyraa Style' },
  authorInitials: { type: String, trim: true, maxlength: 8, default: 'KS' },
  verified: { type: Boolean, default: true },
  followers: { type: Number, min: 0, default: 0 },
  likes: { type: Number, min: 0, default: 0 },
  captionTitle: { type: String, trim: true, maxlength: 160, default: '' },
  caption: { type: String, trim: true, maxlength: 1000, default: '' },
  commentsCount: { type: Number, min: 0, default: 0 },
  timeAgo: { type: String, trim: true, maxlength: 80, default: '' },
  extraCount: { type: Number, min: 0, default: 0 },
  seedKey: { type: String, trim: true, maxlength: 100, default: undefined }
}, { timestamps: true });
module.exports = mongoose.model('Diary', DiarySchema);
