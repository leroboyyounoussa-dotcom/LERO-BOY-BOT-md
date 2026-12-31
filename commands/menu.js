const { buildMenu } = require('../lib/menuStyle');
const registry = require('./registry');
const config = require('../config');
const count = Object.values(registry).reduce((n,a)=>n+a.length,0);
async function run({ sock, msg, text, sender, reply }) {
  const cmd = (text || 'menu').trim().split(/\s+/)[0].toLowerCase();
  if (cmd === 'ping') return reply(`🏓 Pong ! ${Math.round(process.uptime()*1000)} ms`);
  if (cmd === 'alive') return reply(`🟢 ${config.botName} est actif. Uptime: ${require('../lib/functions').uptime()}`);
  if (cmd === 'ram') return reply(`RAM RSS: ${(process.memoryUsage().rss/1048576).toFixed(1)} MB`);
  if (cmd === 'uptime') return reply(require('../lib/functions').uptime());
  if (cmd === 'botinfo') return reply(`${config.botName} v${config.version}\nPréfixe: ${config.prefix}\nCommandes déclarées: ${count}`);
  if (cmd === 'echo') return reply(text.split(/\s+/).slice(1).join(' ') || 'Usage: .echo texte');
  if (cmd === 'profile') return reply(`Profil WhatsApp: ${sender}`);
  const content = buildMenu({ user: msg.pushName || sender, commandCount: count });
  const fs = require('fs');
  const path = require('path');
  const imagePath = path.resolve(config.menuImage);
  if (fs.existsSync(imagePath)) {
    try { await sock.sendMessage(msg.key.remoteJid, { image: fs.readFileSync(imagePath), caption: content }); return; }
    catch (e) { console.error('[MENU IMAGE]', e.message); }
  }
  return reply(content);
}
module.exports = { run };
