async function run({sock,msg,sender,jid,cmd,args,reply,db}) {
  if(!jid.endsWith('@g.us')) return reply('Cette commande doit être utilisée dans un groupe.');
  try {
    const meta=await sock.groupMetadata(jid), value=args.join(' ');
    const targets=(msg.message?.extendedTextMessage?.contextInfo?.mentionedJid||[]);
    switch(cmd) {
      case 'groupinfo': return reply(`📌 ${meta.subject}\n👥 Membres: ${meta.participants.length}\n📝 ${meta.desc||'Aucune description'}`);
      case 'membercount': return reply(`👥 ${meta.participants.length} membres`);
      case 'grouplink': { const code=await sock.groupInviteCode(jid); return reply(`https://chat.whatsapp.com/${code}`); }
      case 'listadmins': return reply(meta.participants.filter(p=>p.admin).map(p=>p.id).join('\n')||'Aucun admin.');
      case 'tagall': case 'hidetag': { const mentions=meta.participants.map(p=>p.id); return sock.sendMessage(jid,{text: value || '📢 Message aux membres',mentions}); }
      case 'tagadmins': { const mentions=meta.participants.filter(p=>p.admin).map(p=>p.id); return sock.sendMessage(jid,{text:value||'📢 Administrateurs',mentions}); }
      case 'randommember': { const p=meta.participants[Math.floor(Math.random()*meta.participants.length)]; return reply(`🎲 ${p.id}`); }
      case 'setgname': if(!value) return reply('Usage: .setgname nouveau nom'); await sock.groupUpdateSubject(jid,value); return reply('Nom du groupe modifié.');
      case 'setgdesc': await sock.groupUpdateDescription(jid,value); return reply('Description modifiée.');
      case 'lock': await sock.groupSettingUpdate(jid,'announcement'); return reply('Groupe verrouillé (admins uniquement).');
      case 'unlock': await sock.groupSettingUpdate(jid,'not_announcement'); return reply('Groupe ouvert.');
      case 'kick': if(!targets.length) return reply('Réponds au message ou mentionne un membre.'); await sock.groupParticipantsUpdate(jid,targets,'remove'); return reply('Action effectuée.');
      case 'add': if(!value) return reply('Usage: .add numéro'); await sock.groupParticipantsUpdate(jid,[value.replace(/\D/g,'')+'@s.whatsapp.net'],'add'); return reply('Demande d’ajout envoyée.');
      case 'promote': case 'demote': if(!targets.length) return reply('Mentionne le membre cible.'); await sock.groupParticipantsUpdate(jid,targets,cmd); return reply('Action effectuée.');
      case 'del': { const q=msg.message?.extendedTextMessage?.contextInfo?.stanzaId; if(!q) return reply('Réponds au message à supprimer.'); const participant=msg.message.extendedTextMessage.contextInfo.participant||sender; await sock.sendMessage(jid,{delete:{remoteJid:jid,id:q,fromMe:false,participant}}); return; }
      case 'leave': await sock.groupLeave(jid); return;
      default: return reply(`👥 .${cmd}: commande reconnue. Cette action nécessite une implémentation WhatsApp spécifique ou une configuration supplémentaire; aucune action fictive n'est exécutée.`);
    }
  } catch(e) { console.error('[GROUP]',e); return reply('Action de groupe impossible: vérifie les droits admin du bot et les paramètres du groupe.'); }
}
module.exports={run};
