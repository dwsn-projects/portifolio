const crypto = require("crypto");
const secret = () => process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "";
const sign = p => crypto.createHmac("sha256", secret()).update(p).digest("base64url");
const sha = s => crypto.createHash("sha256").update(String(s)).digest();
exports.checkPassword = pw => crypto.timingSafeEqual(sha(pw), sha(process.env.ADMIN_PASSWORD || ""));
exports.issue = () => { const p = Buffer.from(JSON.stringify({ exp: Date.now() + 12 * 3600e3 })).toString("base64url"); return p + "." + sign(p) };
exports.verify = tok => {
  try {
    const [p, s] = String(tok || "").split("."); if (!p || !s || !secret()) return false;
    const a = Buffer.from(s), b = Buffer.from(sign(p)); if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    return JSON.parse(Buffer.from(p, "base64url").toString()).exp > Date.now();
  } catch { return false }
};
