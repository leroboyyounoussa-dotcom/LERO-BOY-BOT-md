async function run({cmd,args,reply,sender,db,isOwner}) {
 const data=db.read('premium'), n=sender.split('@')[0], target=(args[0]||n).replace(/\D/g,'');
 switch(cmd) {
  case 'premium': case 'checkpremium': return reply(data[n]?'⭐ Premium actif':'Premium non actif.');
  case 'listpremium': return reply(Object.keys(data).length?Object.keys(data).join('\n'):'Aucun membre premium.');
  case 'addpremium': case 'vip': case 'addvip': if(!isOwner(sender)) return reply('Owner uniquement.'); if(!target) return reply('Usage: .addpremium numéro'); data[target]={since:Date.now()}; db.write('premium',data); return reply('Premium ajouté.');
  case 'delpremium': case 'delvip': if(!isOwner(sender)) return reply('Owner uniquement.'); delete data[target]; db.write('premium',data); return reply('Premium retiré.');
  case 'buypremium': return reply('Contacte le Owner pour connaître les conditions Premium.');
  default: return reply('Fonction Premium locale.');
 }
}
module.exports={run};
