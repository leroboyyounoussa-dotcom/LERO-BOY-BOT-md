const { safeText } = require('../lib/functions');
async function run({sock,msg,sender,jid,cmd,args,reply,isOwner,db,config}) {
  const value=args.join(' ');
  const owners=db.read('owners'); const bans=db.read('bans');
  switch(cmd) {
    case 'owner': return reply(`👑 Owner: ${config.ownerNumber}`);
    case 'mode': return reply(`Mode actuel: ${config.mode}`);
    case 'public': config.mode='public'; return reply('Mode public activé. Modifie config.js pour conserver ce réglage après redémarrage.');
    case 'private': config.mode='private'; return reply('Mode privé activé. Modifie config.js pour conserver ce réglage après redémarrage.');
    case 'setprefix': if(!value || value.length>3) return reply('Usage: .setprefix [1 à 3 caractères]'); config.prefix=value; return reply(`Préfixe changé en ${value} (non persistant: édite config.js).`);
    case 'addowner': { const n=value.replace(/\D/g,''); if(!n) return reply('Usage: .addowner numéro'); if(!owners.includes(n)) owners.push(n); db.write('owners',owners); return reply('Owner ajouté.'); }
    case 'delowner': { const n=value.replace(/\D/g,''); db.write('owners',owners.filter(x=>x!==n && x!==config.ownerNumber)); return reply('Owner retiré (owner principal protégé).'); }
    case 'listowners': return reply([config.ownerNumber,...owners].join('\n'));
    case 'block': case 'ban': { const n=(value.replace(/\D/g,'') || sender.split('@')[0]); if(!bans.includes(n)) bans.push(n); db.write('bans',bans); return reply(`Accès bloqué pour ${n}.`); }
    case 'unblock': case 'unban': { const n=value.replace(/\D/g,''); db.write('bans',bans.filter(x=>x!==n)); return reply(`Accès rétabli pour ${n}.`); }
    case 'banlist': return reply(bans.length?bans.join('\n'):'Liste vide.');
    case 'backup': return reply('Base JSON située dans ./database. Copie ce dossier et ./session hors du serveur dans un emplacement privé.');
    case 'clearram': if(global.gc) { global.gc(); return reply('Garbage collection demandée.'); } return reply('Lance Node avec --expose-gc pour activer cette fonction.');
    case 'setbotname': return reply('Pour changer le nom durablement, modifie botName dans config.js puis redémarre.');
    case 'setownername': return reply('Le numéro Owner est configuré dans config.js.');
    case 'restart': return reply('Redémarrage automatique non activé pour éviter une boucle de panne. Redémarre le processus depuis ton hébergeur.');
    case 'mygroups': { const gs=Object.keys(db.read('groups')); return reply(gs.length?gs.join('\n'):'Aucun groupe mémorisé.'); }
    default: return reply(`⚙️ .${cmd}: action non activée dans cette version. Les actions WhatsApp sensibles (broadcast massif, appels, changements de profil et réglages automatiques) sont volontairement désactivées pour éviter les abus. Consulte README.md.`);
  }
}
module.exports={run};
