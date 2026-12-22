const Diary = require('../models/Diary');
const DiaryCollage = require('../models/DiaryCollage');
const { storeLocalImage, removeLocalImage } = require('../services/localImageStorage');

const sortedSlots = (slots) => [1, 2, 3, 4].map((position) => slots.find((slot) => Number(slot.position) === position));
const errorResponse = (res, status, message, field) => res.status(status).json({ success: false, message, error: message, field });

exports.getDiaryCollage = async (req, res, next) => {
  try {
    res.set('Cache-Control', 'no-store, max-age=0');
    const [diaries, legacy] = await Promise.all([
      Diary.find({ isPublished: true, isDeleted: false }).sort({ order: 1, createdAt: 1 }).lean(),
      Diary.countDocuments({ isDeleted: false })
    ]);
    if (diaries.length) return res.json({ success: true, data: diaries });
    if (legacy === 0) {
      const old = await DiaryCollage.findOne({ key: 'homepage' }).lean();
      if (old?.slots?.length === 4) return res.json({ success: true, data: [{ _id: 'legacy-homepage', slots: old.slots, isPublished: true, createdAt: old.updatedAt || old.createdAt }] });
    }
    return res.json({ success: true, data: [] });
  } catch (error) { return next(error); }
};

exports.listAdminDiaries = async (req, res, next) => {
  try { res.set('Cache-Control', 'no-store'); const diaries = await Diary.find({ isDeleted: false }).sort({ order: 1, createdAt: -1 }).lean(); return res.json({ success: true, data: diaries }); }
  catch (error) { return next(error); }
};

exports.getAdminDiary = async (req, res, next) => {
  try { const diary = await Diary.findOne({ _id: req.params.id, isDeleted: false }).lean(); if (!diary) return errorResponse(res, 404, 'Diary not found.', 'id'); return res.json({ success: true, data: diary }); }
  catch (error) { return next(error); }
};

async function makeSlots(req, current) {
  const slots = [];
  const createdUrls = [];
  for (let position = 1; position <= 4; position += 1) {
    const existing = current?.slots?.find((slot) => slot.position === position);
    const file = req.files?.[`slot${position}`]?.[0];
    let image = existing?.image || '';
    if (file) { const stored = await storeLocalImage(file, 'diaries', 1600); image = stored.url; createdUrls.push(image); }
    if (!image) { const error = new Error(`Upload an image for slot ${position}.`); error.statusCode = 400; error.field = `slot${position}`; throw error; }
    const submittedAlt = req.body?.[`alt${position}`];
    slots.push({ position, image, alt: String(submittedAlt ?? existing?.alt ?? '').trim().slice(0, 180) });
  }
  return { slots: sortedSlots(slots), createdUrls };
}

exports.createDiary = async (req, res, next) => {
  let createdUrls = [];
  try {
    const made = await makeSlots(req); createdUrls = made.createdUrls;
    const order = Number.isFinite(Number(req.body?.order)) ? Number(req.body.order) : 0;
    const diary = await Diary.create({ slots: made.slots, isPublished: req.body?.isPublished !== 'false', order, ...diaryDetails(req.body) });
    return res.status(201).json({ success: true, data: diary });
  } catch (error) { await Promise.all(createdUrls.map(removeLocalImage)); if (error.field) return errorResponse(res, error.statusCode || 400, error.message, error.field); return next(error); }
};

exports.updateDiary = async (req, res, next) => {
  let createdUrls = [];
  try {
    const current = await Diary.findOne({ _id: req.params.id, isDeleted: false });
    if (!current) return errorResponse(res, 404, 'Diary not found.', 'id');
    const made = await makeSlots(req, current); createdUrls = made.createdUrls;
    const update = { slots: made.slots };
    Object.assign(update, diaryDetails(req.body));
    if (req.body?.order !== undefined && Number.isFinite(Number(req.body.order))) update.order = Number(req.body.order);
    const diary = await Diary.findByIdAndUpdate(current._id, { $set: update }, { new: true, runValidators: true });
    for (const oldSlot of current.slots) { const nextSlot = made.slots.find((slot) => slot.position === oldSlot.position); if (nextSlot?.image !== oldSlot.image) await removeLocalImage(oldSlot.image).catch(() => {}); }
    return res.json({ success: true, data: diary });
  } catch (error) { await Promise.all(createdUrls.map(removeLocalImage)); if (error.field) return errorResponse(res, error.statusCode || 400, error.message, error.field); return next(error); }
};

const optionalText = (value, max = 500) => String(value ?? '').trim().slice(0, max);
function diaryDetails(body = {}) {
  const fields = {};
  for (const [key, max] of Object.entries({ authorName: 100, authorInitials: 8, captionTitle: 160, caption: 1000, timeAgo: 80, seedKey: 100 })) {
    if (body[key] !== undefined) fields[key] = optionalText(body[key], max);
  }
  for (const [key, max] of Object.entries({ followers: 99999999, likes: 99999999, commentsCount: 99999999, extraCount: 9999, order: 99999999 })) {
    if (body[key] !== undefined && body[key] !== '') fields[key] = Math.max(0, Math.min(max, Number(body[key]) || 0));
  }
  if (body.verified !== undefined) fields.verified = body.verified === true || body.verified === 'true';
  return fields;
}

exports.setDiaryStatus = async (req, res, next) => {
  try {
    if (typeof req.body?.isPublished !== 'boolean') return errorResponse(res, 400, 'isPublished must be true or false.', 'isPublished');
    const diary = await Diary.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, { $set: { isPublished: req.body.isPublished } }, { new: true, runValidators: true });
    if (!diary) return errorResponse(res, 404, 'Diary not found.', 'id');
    return res.json({ success: true, data: diary });
  } catch (error) { return next(error); }
};

exports.deleteDiary = async (req, res, next) => {
  try {
    const diary = await Diary.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, { $set: { isDeleted: true, isPublished: false } }, { new: true });
    if (!diary) return errorResponse(res, 404, 'Diary not found.', 'id');
    await Promise.all((diary.slots || []).map((slot) => removeLocalImage(slot.image)));
    return res.json({ success: true, message: 'Diary hidden from lists.', data: diary });
  } catch (error) { return next(error); }
};
