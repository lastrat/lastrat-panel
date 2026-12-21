import { encryptBlob } from "./crypto.js";
const unix = (iso) => iso ? Math.floor(new Date(iso).getTime() / 1000) : 0;
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*" } });
const bad = (msg, status = 400) => json({ ok: false, error: msg }, status);

// Construit le bloc de connexion déchiffré par l'app, à partir d'une ligne `servers`.
function serverConn(srv) {
  const c = (srv.conn && typeof srv.conn === "object") ? srv.conn : {};
  return {
    protocol: c.protocol || srv.protocol?.toLowerCase() || "vless",
    host: c.host || srv.host, port: c.port || srv.port || 443,
    uuid: c.uuid || srv.uuid || "", user: c.user || "", pass: c.pass || "",
    security: c.security || "tls", transport: c.transport || "ws",
    sni: c.sni || "", host_hdr: c.host_hdr || "", path: c.path || "/",
    fp: c.fp || "chrome", alpn: c.alpn || "", flow: c.flow || "",
    encryption: c.encryption || "none", method: c.method || "aes-256-gcm",
    pbk: c.pbk || "", sid: c.sid || "", mode: c.mode || "", payload: c.payload || "",
    allowInsecure: !!c.allowInsecure, antiDpi: !!c.antiDpi, dns: c.dns || "",
    wgPriv: c.wgPriv || "", wgPub: c.wgPub || "", wgAddr: c.wgAddr || "10.0.0.2/32",
    carrier: srv.carrier || "all",
  };
}

// Transforme une ligne `configs` + ses serveurs en objet lisible par l'app, avec blob chiffré pour ce HWID.
function buildConfig(cfg, servers, hwid) {
  const main = servers.find(s => s.id === cfg.server_id) || servers.find(s => s.state === "actif") || servers[0];
  const backup = servers.find(s => s.id === cfg.server_backup) || servers.find(s => s !== main && s.state === "actif");
  const endpoints = [main, backup].filter(Boolean).map(s => serverConn(s));
  const inner = { endpoints, name: cfg.client_name || "Client", carrier: endpoints[0]?.carrier || "all" };
  return {
    cid: cfg.id, name: cfg.client_name || "Client", plan: cfg.plan_name || "",
    gb: cfg.gb || 0, used: Number(cfg.used_bytes || 0), exp: unix(cfg.expires_at),
    down_mbps: cfg.down_mbps || 0, up_mbps: cfg.up_mbps || 0, state: cfg.state,
    mode: cfg.quota_mode || "commun", rev: cfg.rev || 1,
    blob: encryptBlob(inner, hwid),
  };
}

function cmpVer(a, b) { const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) { if ((pa[i] || 0) > (pb[i] || 0)) return 1; if ((pa[i] || 0) < (pb[i] || 0)) return -1; } return 0; }
export { unix, json, bad, serverConn, buildConfig, cmpVer };
