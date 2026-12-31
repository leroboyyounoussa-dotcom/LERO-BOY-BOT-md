const fs = require('fs');
const path = require('path');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const config = require('./config');
const db = require('./lib/database');
const registry = require('./commands/registry');
const menu = require('./commands/menu');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');

const ownerJid = `${config.ownerNumber}@s.whatsapp.net`;
const commandMap = new Map();
for (const [category, names] of Object.entries(registry)) for (const name of names) commandMap.set(name, category);
const commandCount = commandMap.size;
let sock;
let reconnecting = false;

function normalizeJid(jid='') { return jid.replace(/:\d+@/, '@'); }
function isOwner(jid) {
  const number = normalizeJid(jid).split('@')[0].split(':')[0];
  const owners = db.read('owners');
  return number === config.ownerNumber || owners.includes(number);
}
async function sendText(jid, text) {
  try { await sock.sendMessage(jid, { text: String(text).slice(0, 60000) }); }
  catch (e) { console.error('[SEND]', e.message); }
}
async function start() {
  try {
    db.ensure();
    const { state, saveCreds } = await useMultiFileAuthState(path.resolve(config.sessionDir));
    let version;
    try { ({ version } = await fetchLatestBaileysVersion()); } catch { version = undefined; }
    sock = makeWASocket({
      version, auth: state, logger: pino({ level: 'silent' }),
      printQRInTerminal: false, browser: ['LERO BOY BOT','Chrome','1.0.0'],
      markOnlineOnConnect: false, syncFullHistory: false,
      getMessage: async () => ({ conversation: '' })
    });
    sock.ev.on('creds.update', async () => { try { await saveCreds(); } catch(e) { console.error('[SESSION]',e.message); } });
    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
      try {
        if (qr) qrcode.generate(qr, { small: true });
        if (connection === 'connecting' && process.env.PAIRING_NUMBER && !state.creds.registered) {
          try {
            const phone = process.env.PAIRING_NUMBER.replace(/\\D/g,'');
            if (phone && !global.__pairingRequested) {
              global.__pairingRequested = true;
              const code = await sock.requestPairingCode(phone);
              console.log(`PAIRING CODE: ${code}`);
            }
          } catch (e) { console.error('[PAIRING CODE]', e.message); global.__pairingRequested = false; }
        }
        if (connection === 'open') {
          reconnecting = false;
          console.log(`✅ ${config.botName} connecté. ${commandCount} commandes déclarées.`);
          await sendText(ownerJid, `✅ ${config.botName} est en ligne. Envoie .menu pour afficher le menu.`);
        }
        if (connection === 'close') {
          const code = lastDisconnect?.error?.output?.statusCode;
          if (code !== DisconnectReason.loggedOut && !reconnecting) {
            reconnecting = true; setTimeout(() => start().catch(console.error), 4000);
          } else console.error('Session déconnectée. Supprime session uniquement si tu veux refaire le pairing.');
        }
      } catch(e) { console.error('[CONNECTION UPDATE]', e); }
    });
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        try {
          if (!msg.message || msg.key.fromMe) continue;
          const jid = msg.key.remoteJid;
          if (jid === 'status@broadcast') continue;
          const sender = normalizeJid(msg.key.participant || jid);
          const body = msg.message.conversation || msg.message.extendedTextMessage?.text ||
            msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || '';
          if (!body.startsWith(config.prefix)) continue;
          const [raw, ...args] = body.slice(config.prefix.length).trim().split(/\s+/);
          const cmd = (raw || '').toLowerCase();
          if (!cmd) continue;
          const category = commandMap.get(cmd);
          const reply = (t) => sendText(jid, t);
          if (!category) { await reply(`Commande inconnue: ${cmd}. Tape ${config.prefix}menu.`); continue; }
          if (config.mode === 'private' && !isOwner(sender)) { await reply('🔒 Bot en mode privé.'); continue; }
          if (db.read('bans').includes(sender.split('@')[0]) && !isOwner(sender)) { await reply('Accès désactivé.'); continue; }
          if (['menu','selectmenu','gifmenu','allmenu','profile','ownermenu','groupmenu','channelmenu','dlmenu','stickermenu','toolsmenu','ping','alive','ram','uptime','botinfo','echo','pairmd','pair','portfolio'].includes(cmd)) {
            await menu.run({ sock, msg, text: cmd + ' ' + args.join(' '), sender, reply }); continue;
          }
          if (category === 'owner' && !isOwner(sender)) { await reply('⛔ Commande réservée au Owner.'); continue; }
          if (category === 'group' && jid.endsWith('@g.us')) {
            const metadata = await sock.groupMetadata(jid);
            const participant = metadata.participants.find(p => normalizeJid(p.id) === sender);
            if (!participant?.admin && !isOwner(sender)) { await reply('⛔ Réservé aux administrateurs du groupe.'); continue; }
          }
          if (category === 'channel' && !isOwner(sender)) { await reply('⛔ Les commandes chaîne sont réservées au Owner.'); continue; }
          const handler = require(`./commands/${category}.js`);
          await handler.run({ sock, msg, sender, jid, cmd, args, reply, isOwner, db, config });
        } catch (e) { console.error('[MESSAGE HANDLER]', e); try { await sendText(msg.key.remoteJid, '⚠️ Erreur interne contrôlée. Réessaie avec une commande valide.'); } catch {} }
      }
    });
  } catch (e) { console.error('[START]', e); setTimeout(() => start().catch(console.error), 5000); }
}
process.on('unhandledRejection', e => console.error('[UNHANDLED REJECTION]', e));
process.on('uncaughtException', e => console.error('[UNCAUGHT EXCEPTION]', e));
start();
