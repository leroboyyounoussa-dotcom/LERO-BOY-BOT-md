# LERO BOY BOT

Bot WhatsApp Node.js + Baileys, pairing code, session persistante multi-fichiers et base JSON.

## Installation
1. Installe Node.js 20 ou plus récent.
2. Décompresse `LERO-BOY-BOT.zip`.
3. Dans le dossier `LERO-BOY-BOT`, exécute `npm install`.
4. Lance `npm start`.
5. Scanne le QR affiché dans le terminal avec WhatsApp > Appareils connectés.

## Pairing code
Cette version conserve la session Baileys et affiche le QR de connexion. Le pairing code nécessite un numéro de téléphone fourni au démarrage et une gestion de l'événement `requestPairingCode`; il n'est pas activé par défaut dans cette archive. Ne partage jamais le dossier `session`.

## Configuration
Les valeurs demandées sont dans `config.js`. Le mode et le préfixe changés en mémoire via les commandes ne sont pas persistés: modifie `config.js` pour les conserver.

## Commandes et limites honnêtes
Le menu est construit depuis `commands/registry.js`; son compteur est calculé depuis les commandes enregistrées. Total déclaré: **448 commandes distinctes** (448 entrées de catégories avant déduplication).
Plusieurs commandes nécessitent une API tierce ou une implémentation média/WhatsApp spécifique. Elles répondent explicitement qu'un service est requis au lieu d'inventer un résultat. Les opérations de chaîne en masse sont bloquées par conception. Les actions owner et admin sont protégées au niveau du routeur.

## Sécurité
- Ne publie jamais `session/`, `database/` contenant des données privées, ni tes secrets.
- Utilise le bot uniquement avec le consentement des membres et sans spam.
- Baileys est un client non officiel; WhatsApp peut limiter ou déconnecter un compte.
- Le numéro Owner est `22799357141`.
