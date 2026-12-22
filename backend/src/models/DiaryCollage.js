const mongoose = require('mongoose');
const SlotSchema = new mongoose.Schema({ position: { type: Number, required: true, min: 1, max: 4 }, image: { type: String, required: true }, alt: { type: String, trim: true, maxlength: 180, default: '' } }, { _id: false });
const DiaryCollageSchema = new mongoose.Schema({ key: { type: String, default: 'homepage', unique: true }, slots: { type: [SlotSchema], validate: (slots) => slots.length === 4 } }, { timestamps: true });
module.exports = mongoose.model('DiaryCollage', DiaryCollageSchema);
