const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const { migrateLocalUploads } = require('../services/gridFsStorage');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const apply = process.argv.includes('--apply');
  const files = await migrateLocalUploads({ apply });
  console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', count: files.length, files }, null, 2));
}

main().catch((error) => { console.error(`[GridFS migration] ${error.name}: ${error.message}`); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
