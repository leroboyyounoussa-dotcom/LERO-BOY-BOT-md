async function run({cmd,reply}) {
  return reply(`Commande .${cmd} reconnue dans la catégorie PROTECTION, mais cette fonction nécessite un service externe ou un traitement média dédié. Le bot ne prétend pas avoir effectué l'action.`);
}
module.exports={run};
