const path = require('node:path');
const fs = require('node:fs/promises');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Diary = require('../models/Diary');
const DiaryCollage = require('../models/DiaryCollage');

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000, autoIndex: false });
  const oldRows = await DiaryCollage.find({}).lean();
  const newCount = await Diary.countDocuments({});
  const alreadyCopied = await Diary.countDocuments({ legacySourceId: { $in: oldRows.map(row => String(row._id)) } });
  const dryRun = !process.argv.includes('--apply');
  console.log(JSON.stringify({ mode: dryRun ? 'dry-run' : 'apply', legacyCollageCount: oldRows.length, diaryCount: newCount, alreadyCopied, wouldCopy: oldRows.length - alreadyCopied }));
  if (dryRun || alreadyCopied === oldRows.length) return;

  const backupDir = path.resolve(__dirname, '../../../backups');
  await fs.mkdir(backupDir, { recursive: true });
  const backupName = `diary-migration-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  const backupPath = path.join(backupDir, backupName);
  const backupBefore = { diaryCollages: await DiaryCollage.find({}).lean(), diaries: await Diary.find({}).lean() };
  await fs.writeFile(backupPath, JSON.stringify(backupBefore, null, 2), { flag: 'wx' });
  const oldCountChecked = await DiaryCollage.countDocuments({});
  const newCountChecked = await Diary.countDocuments({});
  if (oldCountChecked !== backupBefore.diaryCollages.length || newCountChecked !== backupBefore.diaries.length) throw new Error('Backup count check failed; migration stopped.');
  for (const old of oldRows) {
    if (await Diary.exists({ legacySourceId: String(old._id) })) continue;
    if (!Array.isArray(old.slots) || old.slots.length !== 4) continue;
    await Diary.create({ slots: old.slots, isPublished: true, order: 0, legacySourceId: String(old._id), createdAt: old.createdAt || new Date(), updatedAt: old.updatedAt || new Date() });
  }
  console.log(JSON.stringify({ migrated: await Diary.countDocuments({ legacySourceId: { $in: oldRows.map(row => String(row._id)) } }), backupFile: backupName }));
}

run().catch(error => { console.error(`[Diary migration] ${error.name || 'Error'}: ${error.message}`); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
