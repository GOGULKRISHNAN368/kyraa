const fs = require('node:fs/promises');
const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  const manifestArg = process.argv.find((arg) => arg.startsWith('--manifest='));
  if (!manifestArg) throw new Error('Pass --manifest=<path-to-manifest.json>. Default behavior is dry-run; add --apply to insert missing _id values.');
  const manifestPath = path.resolve(manifestArg.slice('--manifest='.length));
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const EJSON = mongoose.mongo.BSON.EJSON;
  const apply = process.argv.includes('--apply');
  const report = [];
  for (const [name, info] of Object.entries(manifest.collections || {})) {
    const rows = EJSON.parse(await fs.readFile(path.resolve(path.dirname(manifestPath), info.file), 'utf8'));
    const collection = mongoose.connection.db.collection(name);
    let existing = 0;
    for (const row of rows) if (row?._id && await collection.findOne({ _id: row._id }, { projection: { _id: 1 } })) existing += 1;
    const wouldInsert = rows.length - existing;
    if (apply && wouldInsert) {
      const operations = [];
      for (const row of rows) if (row?._id) operations.push({ updateOne: { filter: { _id: row._id }, update: { $setOnInsert: row }, upsert: true } });
      await collection.bulkWrite(operations, { ordered: false });
    }
    report.push({ collection: name, backupCount: rows.length, alreadyPresent: existing, wouldInsert, inserted: apply ? wouldInsert : 0 });
  }
  console.log(JSON.stringify({ mode: apply ? 'apply-upsert-missing-only' : 'dry-run', noExistingDocumentsOverwritten: true, report }, null, 2));
}

main().catch((error) => { console.error(`[DB restore] ${error.name}: ${error.message}`); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
