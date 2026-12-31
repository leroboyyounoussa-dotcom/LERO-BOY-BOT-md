const os = require('os');
const config = require('../config');
const { stylize, systemInfo, serverInfo, uptime } = require('./functions');
function buildMenu({ user='Utilisateur', mode=config.mode, commandCount, baileysVersion='Baileys 6.x' }) {
  const mem = process.memoryUsage();
  const ram = `${(mem.rss/1024/1024).toFixed(1)} MB RSS`;
  const now = new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Niamey' });
  const top = [
`╭━━━〔 ${config.botName} 〕━━━┈⊷`,
`┃ 👤 𝗨𝘀𝗲𝗿: ${user}`,
`┃ 👑 𝗢𝘄𝗻𝗲𝗿: ${config.ownerNumber}`,
`┃ 🟢 𝗦𝘁𝗮𝘁𝘂𝘀: Online`,
`┃ ⚙️ 𝗦𝘆𝘀𝘁𝗲𝗺: ${systemInfo()}`,
`┃ 🌐 𝗦𝗲𝗿𝘃𝗲𝗿: ${serverInfo()}`,
`┃ 🔥 𝗠𝗼𝗱𝘂𝗹𝗲𝘀: 15`,
`┃ 📱 𝗕𝗮𝗶𝗹𝗲𝘆𝘀: ${baileysVersion}`,
`┃ 📅 𝗗𝗮𝘁𝗲: ${now}`,
`┃ ⏳ 𝗨𝗽𝘁𝗶𝗺𝗲: ${uptime()}`,
`┃ 🔑 𝗣𝗿𝗲𝗳𝗶𝘅: ${config.prefix}`,
`┃ 🛡️ 𝗠𝗼𝗱𝗲: ${mode}`,
`┃ 📊 𝗥𝗔𝗠: ${ram}`,
`┃ 📂 𝗧𝗼𝘁𝗮𝗹 𝗖𝗼𝗺𝗺𝗮𝗻𝗱𝘀: ${commandCount}`,
`┃ 📦 𝗩𝗲𝗿𝘀𝗶𝗼𝗻: ${config.version}`,
`┃ 📢 𝗖𝗵𝗮𝗶𝗻𝗲: ${config.channelLink}`,
`╰━━━━━━━━━━━━━━━━━━┈⊷`,
``,
` ➤ .𝗺𝗲𝗻𝘂 _tape une commande pour l'utiliser_`
  ];
  const blocks = Object.entries(require('../commands/registry')).map(([key, cmds]) => {
    const heading = key.toUpperCase().replace('&','&');
    return [``, `┌───⭓ ⚡ ${stylize(heading)} ⭓───`, ...cmds.map(c => `│ ⬡ .${stylize(c)}`), `└───────────────────⭓`].join('\n');
  });
  return top.join('\n') + '\n' + blocks.join('\n');
}
module.exports = { buildMenu };
