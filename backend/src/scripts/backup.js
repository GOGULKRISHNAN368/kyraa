const fs = require('node:fs/promises');
const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const directory = path.resolve(__dirname, '../../../backups');
  await fs.mkdir(directory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const database = mongoose.connection.db;
  const EJSON = mongoose.mongo.BSON.EJSON;
  const collections = (await database.listCollections({}, { nameOnly: true }).toArray()).filter((row) => !row.name.startsWith('system.'));
  const manifest = { database: mongoose.connection.name, createdAt: new Date().toISOString(), collections: {} };
  for (const { name } of collections) {
    const rows = await database.collection(name).find({}).toArray();
    const file = `${stamp}-${name}.json`;
    await fs.writeFile(path.join(directory, file), EJSON.stringify(rows, null, 2, { relaxed: false }), { flag: 'wx' });
    manifest.collections[name] = { file, count: rows.length };
  }
  const manifestFile = `${stamp}-manifest.json`;
  await fs.writeFile(path.join(directory, manifestFile), JSON.stringify(manifest, null, 2), { flag: 'wx' });
  console.log(JSON.stringify({ directory, manifest: manifestFile, counts: Object.fromEntries(Object.entries(manifest.collections).map(([name, info]) => [name, info.count])) }, null, 2));
}

main().catch((error) => { console.error(`[DB backup] ${error.name}: ${error.message}`); process.exitCode = 1; }).finally(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });
