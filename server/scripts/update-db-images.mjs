import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'data', 'apsi.db');
const db = new Database(dbPath);

// Get current team data
const teamRow = db.prepare("SELECT data FROM content_sections WHERE name = 'team'").get();
const extraRow = db.prepare("SELECT data FROM content_sections WHERE name = 'extra_team'").get();
const brandsRow = db.prepare("SELECT data FROM content_sections WHERE name = 'brands'").get();

if (teamRow) {
  const team = JSON.parse(teamRow.data);
  console.log("TEAM before:", JSON.stringify(team.map(m => ({ name: m.name, img: m.img })), null, 2));
}

if (extraRow) {
  const extra = JSON.parse(extraRow.data);
  console.log("EXTRA_TEAM before:", JSON.stringify(extra.map(m => ({ name: m.name, img: m.img })), null, 2));
}

if (brandsRow) {
  const brands = JSON.parse(brandsRow.data);
  console.log("BRANDS before:", JSON.stringify(brands.map(b => ({ name: b.name, logo: b.logo })), null, 2));
}

db.close();
