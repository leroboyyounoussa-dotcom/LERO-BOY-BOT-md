async function run({cmd,reply}) {
 return reply(`📢 .${cmd} est protégé: cette commande n'effectue aucune publication, réaction ou action en masse automatiquement. Les opérations de chaîne doivent être ajoutées avec une API WhatsApp Channels officiellement prise en charge et une validation explicite du Owner.`);
}
module.exports={run};
