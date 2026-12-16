
require("dotenv").config();

const express = require("express");
const axios = require("axios");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const {
  WHATSAPP_ACCESS_TOKEN,
  PHONE_NUMBER_ID,
  WEBHOOK_VERIFY_TOKEN,
  META_APP_SECRET,
  GRAPH_API_VERSION
} = process.env;

// Vérification de la configuration
const requiredVariables = [
  "WHATSAPP_ACCESS_TOKEN",
  "PHONE_NUMBER_ID",
  "WEBHOOK_VERIFY_TOKEN",
  "META_APP_SECRET",
  "GRAPH_API_VERSION"
];

const missingVariables = requiredVariables.filter(
  (name) => !process.env[name]
);

if (missingVariables.length > 0) {
  console.error(
    "Configuration manquante :",
    missingVariables.join(", ")
  );
  process.exit(1);
}

if (!/^v\d+\.\d+$/.test(GRAPH_API_VERSION)) {
  console.error("GRAPH_API_VERSION doit être une version Meta valide, par exemple vXX.X remplacée par une vraie version.");
  process.exit(1);
}

// Conserver le corps brut pour vérifier la signature Meta
app.use(
  express.json({
    verify: (req, res, buffer) => {
      req.rawBody = Buffer.from(buffer);
    }
  })
);

// URL de l'API WhatsApp
const API_URL =
  `https://graph.facebook.com/${GRAPH_API_VERSION}/${PHONE_NUMBER_ID}/messages`;

// Protection contre le traitement répété d'un même message
const processedMessages = new Set();
const MAX_PROCESSED_MESSAGES = 5000;

// Vérification de la signature officielle Meta
function verifyMetaSignature(req) {
  const signature = req.headers["x-hub-signature-256"];

  if (!signature || !req.rawBody) {
    return false;
  }

  const expected =
    "sha256=" +
    crypto
      .createHmac("sha256", META_APP_SECRET)
      .update(req.rawBody)
      .digest("hex");

  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (receivedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    receivedBuffer,
    expectedBuffer
  );
}

// Envoyer un message WhatsApp
async function sendMessage(to, message) {
  try {
    await axios.post(
      API_URL,
      {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to,
        type: "text",
        text: {
          preview_url: false,
          body: message
        }
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
          "Content-Type": "application/json"
        },
        timeout: 15000
      }
    );

    console.log("Message envoyé à :", to);
  } catch (error) {
    console.error(
      "Erreur d'envoi WhatsApp :",
      error.response?.data || error.message
    );
  }
}

// Menu du bot
function getMenu() {
  return `
╔════════════════════════╗
       LERO BOY BOT
╚════════════════════════╝

Bienvenue sur LERO BOY BOT !

COMMANDES DISPONIBLES

.menu
Afficher le menu.

.help
Afficher l'aide.

.ping
Vérifier si le bot répond.

.info
Informations sur le bot.

╔════════════════════════╗
     Créé par LERO BOY
╚════════════════════════╝
`;
}

// Traiter les commandes
async function handleMessage(message) {
  const from = message.from;

  const text =
    message.text?.body?.trim() || "";

  if (!from || !text) return;

  const command = text.toLowerCase().split(/\s+/)[0];

  console.log("Commande reçue :", command);

  switch (command) {
    case ".menu":
    case ".help":
      await sendMessage(from, getMenu());
      break;

    case ".ping":
      await sendMessage(from, "Pong ! LERO BOY BOT est actif.");
      break;

    case ".info":
      await sendMessage(
        from,
        "LERO BOY BOT V1\nVersion : 1.0.0\nPlateforme : WhatsApp Cloud API officielle Meta."
      );
      break;

    default:
      await sendMessage(
        from,
        "Commande inconnue. Écris .menu pour voir les commandes disponibles."
      );
  }
}

// Vérification du serveur
app.get("/", (req, res) => {
  res.send("LERO BOY BOT V1 fonctionne.");
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    bot: "LERO BOY BOT V1",
    platform: "WhatsApp Cloud API"
  });
});

// Vérification du webhook par Meta
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    token === WEBHOOK_VERIFY_TOKEN &&
    challenge
  ) {
    console.log("Webhook vérifié avec succès.");
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

// Réception des événements WhatsApp
app.post("/webhook", async (req, res) => {
  if (!verifyMetaSignature(req)) {
    console.warn("Signature Meta invalide.");
    return res.sendStatus(401);
  }

  // Répondre rapidement à Meta
  res.sendStatus(200);

  try {
    const body = req.body;

    if (body.object !== "whatsapp_business_account") {
      return;
    }

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value || {};

        for (const message of value.messages || []) {
          if (!message.id) continue;

          if (processedMessages.has(message.id)) {
            continue;
          }

          processedMessages.add(message.id);

          if (processedMessages.size > MAX_PROCESSED_MESSAGES) {
            const oldest =
              processedMessages.values().next().value;
            processedMessages.delete(oldest);
          }

          await handleMessage(message);
        }
      }
    }
  } catch (error) {
    console.error(
      "Erreur de traitement :",
      error.message
    );
  }
});

// Gestion des erreurs générales
app.use((err, req, res, next) => {
  console.error("Erreur serveur :", err.message);

  if (!res.headersSent) {
    res.status(500).json({
      error: "Erreur interne du serveur."
    });
  }
});

// Démarrage
app.listen(PORT, () => {
  console.log("================================");
  console.log("      LERO BOY BOT V1");
  console.log("================================");
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log("Webhook : /webhook");
  console.log("Santé : /health");
});
