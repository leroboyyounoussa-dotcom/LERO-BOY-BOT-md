const fs = require('fs');
const path = require('path');
const dir = path.resolve(process.cwd(), 'database');
const defaults = { users: {}, groups: {}, premium: {}, settings: {}, bans: [], owners: [] };
function ensure() {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, value] of Object.entries(defaults)) {
    const file = path.join(dir, `${name}.json`);
    if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(value, null, 2));
  }
}
function read(name) {
  ensure();
  const file = path.join(dir, `${name}.json`);
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { console.error(`[DB] ${name}:`, e.message); return structuredClone(defaults[name] ?? {}); }
}
function write(name, value) {
  ensure();
  const file = path.join(dir, `${name}.json`);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}
function get(name, key) { return read(name)[key]; }
function set(name, key, value) { const data = read(name); data[key] = value; write(name, data); return value; }
module.exports = { ensure, read, write, get, set };
