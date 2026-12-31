const os=require('os'); const crypto=require('crypto');
async function run({cmd,args,reply}) {
 const v=args.join(' ');
 try {
  switch(cmd) {

   case 'upper': return reply(v.toUpperCase());
   case 'lower': return reply(v.toLowerCase());
   case 'titlecase': return reply(v.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()));
   case 'trim': return reply(v.trim());
   case 'words': return reply(String(v.trim()?v.trim().split(/\s+/).length:0));
   case 'chars': return reply(String([...v].length));
   case 'lines': return reply(String(v ? v.split(/\r?\n/).length : 0));
   case 'repeat': { const [n,...parts]=v.split(/\s+/); const k=Math.max(1,Math.min(10,Number(n)||1)); return reply(parts.join(' ').repeat(k).slice(0,3000)); }
   case 'reversewords': return reply(v.split(/\s+/).reverse().join(' '));
   case 'sortwords': return reply(v.split(/\s+/).filter(Boolean).sort((a,b)=>a.localeCompare(b)).join(' '));
   case 'unique': return reply([...new Set(v.split(/\s+/).filter(Boolean))].join(' '));
   case 'removeempty': return reply(v.split(/\r?\n/).filter(x=>x.trim()).join('\n'));
   case 'slugify': return reply(v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
   case 'urlencode': return reply(encodeURIComponent(v));
   case 'urldecode': try { return reply(decodeURIComponent(v)); } catch { return reply('URL encodée invalide.'); }
   case 'hex': case 'encodehex': return reply(Buffer.from(v).toString('hex'));
   case 'decodehex': try { return reply(Buffer.from(v,'hex').toString('utf8')); } catch { return reply('Hex invalide.'); }
   case 'rot13': return reply(v.replace(/[a-z]/gi,c=>String.fromCharCode(c.charCodeAt(0)+(c.toLowerCase()<'n'?13:-13))));
   case 'palindrome': { const a=v.toLowerCase().replace(/[^a-z0-9]/g,''); return reply(a && a===[...a].reverse().join('')?'Oui, palindrome.':'Non, pas un palindrome.'); }
   case 'isnumber': return reply(v.trim()!=='' && Number.isFinite(Number(v))?'Nombre valide.':'Ce n’est pas un nombre valide.');
   case 'isemail': return reply(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'Format e-mail plausible.':'Format e-mail invalide.');
   case 'isurl': try { const u=new URL(v); return reply(['http:','https:'].includes(u.protocol)?'URL valide.':'Protocole non autorisé.'); } catch { return reply('URL invalide.'); }
   case 'isdate': return reply(!Number.isNaN(Date.parse(v))?'Date interprétable.':'Date invalide.');
   case 'isjson': try { JSON.parse(v); return reply('JSON valide.'); } catch { return reply('JSON invalide.'); }
   case 'jsonpretty': try { return reply(JSON.stringify(JSON.parse(v),null,2)); } catch { return reply('JSON invalide.'); }
   case 'jsonminify': try { return reply(JSON.stringify(JSON.parse(v))); } catch { return reply('JSON invalide.'); }
   case 'randomtext': return reply(['L’effort régulier construit les grands résultats.','Apprends, teste, améliore.','La patience et la discipline font avancer.'][Math.floor(Math.random()*3)]);
   case 'uuid': return reply(crypto.randomUUID());
   case 'timestamp': return reply(String(Date.now()));
   case 'unixdate': { const n=Number(v); return reply(Number.isFinite(n)?new Date(n*1000).toISOString():'Usage: .unixdate timestamp'); }
   case 'day': return reply(new Date().toLocaleDateString('fr-FR',{weekday:'long',timeZone:'Africa/Niamey'}));
   case 'month': return reply(new Date().toLocaleDateString('fr-FR',{month:'long',timeZone:'Africa/Niamey'}));
   case 'year': return reply(new Date().toLocaleDateString('fr-FR',{year:'numeric',timeZone:'Africa/Niamey'}));
   case 'weekday': return reply(new Date().toLocaleDateString('fr-FR',{weekday:'long',timeZone:'Africa/Niamey'}));
   case 'monthname': return reply(new Date().toLocaleDateString('fr-FR',{month:'long',timeZone:'Africa/Niamey'}));
   case 'ordinal': { const n=Number(v); return reply(Number.isInteger(n)?(n===1?'1er':`${n}e`):'Usage: .ordinal nombre'); }
   case 'numberwords': { const n=Number(v); return reply(Number.isInteger(n)&&n>=0&&n<=999999?`Nombre reçu: ${n} (conversion complète en lettres non intégrée).`:'Entre un entier de 0 à 999999.'); }
   case 'morse': { const m={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..',' ':'/'}; return reply([...v.toLowerCase()].map(c=>m[c]||c).join(' ')); }
   case 'unmorse': { const m={'.-':'a','-...':'b','-.-.':'c','-..':'d','.':'e','..-.':'f','--.':'g','....':'h','..':'i','.---':'j','-.-':'k','.-..':'l','--':'m','-.':'n','---':'o','.--.':'p','--.-':'q','.-.':'r','...':'s','-':'t','..-':'u','...-':'v','.--':'w','-..-':'x','-.--':'y','--..':'z','/':' '}; return reply(v.split(' ').map(c=>m[c]||'?').join('')); }
   case 'binarydecode': try { return reply(v.split(/\s+/).map(b=>String.fromCharCode(parseInt(b,2))).join('')); } catch { return reply('Binaire invalide.'); }
   case 'ascii': return reply([...v].map(c=>c.charCodeAt(0)).join(' '));
   case 'arttext': return reply(v?`╔══ ${v.slice(0,100)} ══╗`:'Usage: .arttext texte');
   case 'spoiler': return reply(v?`||${v}||`:'Usage: .spoiler texte');
   case 'strike': return reply(v?[...v].map(c=>c+'\u0336').join(''):'Usage: .strike texte');
   case 'underline': return reply(v?[...v].map(c=>c+'\u0332').join(''):'Usage: .underline texte');
   case 'bold': return reply(v?`*${v}*`:'Usage: .bold texte');
   case 'italic': return reply(v?`_${v}_`:'Usage: .italic texte');
   case 'codepoint': return reply([...v].map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase()).join(' '));
   case 'charcode': return reply([...v].map(c=>c.charCodeAt(0)).join(' '));
   case 'charfromcode': { const n=Number(v); return reply(Number.isInteger(n)&&n>=0&&n<=0x10ffff?String.fromCodePoint(n):'Usage: .charfromcode codepoint'); }
   case 'randomcolor': return reply('#'+Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0'));
   case 'randomemoji': return reply(['😀','🚀','🎉','🌟','🐱','⚽','🔥','🌍'][Math.floor(Math.random()*8)]);
   case 'pick': case 'choice': { const a=v.split('|').map(x=>x.trim()).filter(Boolean); return reply(a.length?a[Math.floor(Math.random()*a.length)]:'Usage: .pick option1 | option2'); }
   case 'shuffletext': return reply([...v].sort(()=>Math.random()-.5).join(''));
   case 'calc': { if(!/^[0-9+\-*/().%\s]+$/.test(v)) return reply('Expression mathématique invalide.'); const n=Function(`"use strict"; return (${v})`)(); return reply(String(n)); }
   case 'time': return reply(new Date().toLocaleString('fr-FR',{timeZone:'Africa/Niamey'}));
   case 'ip': return reply('Adresse réseau locale du serveur: '+(Object.values(os.networkInterfaces()).flat().find(x=>x.family==='IPv4'&&!x.internal)?.address||'indisponible'));
   case 'base64': return reply(v?Buffer.from(v).toString('base64'):'Usage: .base64 texte');
   case 'binary': return reply([...v].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(' '));
   case 'hash': return reply(v?crypto.createHash('sha256').update(v).digest('hex'):'Usage: .hash texte');
   case 'passgen': return reply(crypto.randomBytes(18).toString('base64url'));
   case 'reverse': return reply([...v].reverse().join(''));
   case 'count': return reply(`Caractères: ${v.length}\nMots: ${v.trim()?v.trim().split(/\s+/).length:0}`);
   case 'jid': return reply('JID du message: indisponible dans ce module.');
   case 'quote': return reply(v?`❝ ${v} ❞`:'Usage: .quote texte');
   case 'joke': return reply('Pourquoi les développeurs aiment-ils le mode sombre ? Parce que la lumière attire les bugs. 😄');
   case 'fact': return reply('Fait: une journée terrestre dure environ 24 heures.');
   case 'define': return reply(v?`Définition non connectée au dictionnaire: ${v}. Configure une API de dictionnaire pour une définition vérifiée.`:'Usage: .define mot');
   case 'fancy': return reply(v?[...v].map(c=>c===' '?' ':String.fromCodePoint(c.codePointAt(0)+0x1D41A-97)).join(''):'Usage: .fancy texte');
   case 'readmore': return reply(v?`${v}\n${'\u200e'.repeat(4001)}`:'Usage: .readmore texte');
   case 'shorturl': case 'weather': case 'translate': case 'tts': case 'wiki': case 'currency': case 'github': case 'quran': case 'prayertime': case 'hadith': case 'dua': case 'azkar': case 'lyrics': case 'meme': case 'ai': case 'flux': case 'fetch': case 'tourl': case 'wame': case 'getpp':
    return reply(`.${cmd} nécessite un fournisseur/API externe configuré. Aucun résultat inventé n'est renvoyé.`);
   default: return reply(`.${cmd}: commande reconnue; service externe ou module complémentaire requis.`);
 }
 } catch(e) { console.error('[TOOLS]',e); return reply('Entrée invalide ou erreur de calcul.'); }
}
module.exports={run};
