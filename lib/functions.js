const os = require('os');
const { performance } = require('perf_hooks');
const started = performance.now();
function formatUptime(sec) {
  sec = Math.floor(sec);
  const d = Math.floor(sec / 86400); sec %= 86400;
  const h = Math.floor(sec / 3600); sec %= 3600;
  const m = Math.floor(sec / 60); const s = sec % 60;
  return `${d}j ${h}h ${m}m ${s}s`;
}
function stylize(s) {
  const map = {'a':'𝗮','b':'𝗯','c':'𝗰','d':'𝗱','e':'𝗲','f':'𝗳','g':'𝗴','h':'𝗵','i':'𝗶','j':'𝗷','k':'𝗸','l':'𝗹','m':'𝗺','n':'𝗻','o':'𝗼','p':'𝗽','q':'𝗾','r':'𝗿','s':'𝘀','t':'𝘁','u':'𝘂','v':'𝘃','w':'𝘄','x':'𝘅','y':'𝘆','z':'𝘇'};
  return [...s].map(c => map[c.toLowerCase()] || c).join('');
}
function systemInfo() { return `${os.type()} ${os.release()} (${os.arch()})`; }
function serverInfo() { return `${os.hostname()} · Node ${process.version}`; }
function safeText(s, max=3000) { return String(s ?? '').slice(0,max); }
function uptime() { return formatUptime(process.uptime()); }
module.exports = { formatUptime, stylize, systemInfo, serverInfo, safeText, uptime, started };
