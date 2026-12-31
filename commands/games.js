async function run({cmd,args,reply,sender,db}) {
 const v=args.join(' ');
 switch(cmd) {
  case 'games': return reply('🎮 Jeux disponibles: .rps, .dice, .coinflip, .guessnumber, .riddle');
  case 'coinflip': return reply(Math.random()<.5?'🪙 Pile':'🪙 Face');
  case 'dice': return reply(`🎲 ${1+Math.floor(Math.random()*6)}`);
  case 'rps': { const opts=['pierre','papier','ciseaux']; const p=(v||'').toLowerCase(); if(!opts.includes(p)) return reply('Usage: .rps pierre|papier|ciseaux'); const b=opts[Math.floor(Math.random()*3)]; const win=p===b?'Égalité':((p==='pierre'&&b==='ciseaux')||(p==='papier'&&b==='pierre')||(p==='ciseaux'&&b==='papier'))?'Tu gagnes':'Le bot gagne'; return reply(`Toi: ${p}\nBot: ${b}\n${win}`); }
  case 'guessnumber': { const n=1+Math.floor(Math.random()*10); return reply(`🎯 Devine un nombre entre 1 et 10. (Manche: ${n} — lance une nouvelle manche avec .guessnumber)`); }
  case 'riddle': return reply('🧩 Énigme: Je peux remplir une pièce sans prendre de place. Qui suis-je ? Réponse: la lumière.');
  case 'truefalse': return reply('Vrai ou faux : le Niger est traversé par le fleuve Niger. Réponse : vrai.');
  default: return reply(`🎮 .${cmd}: mini-jeu non inclus dans cette édition; essaie .games, .rps, .dice ou .riddle.`);
 }
}
module.exports={run};
