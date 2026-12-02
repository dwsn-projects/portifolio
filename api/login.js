const { checkPassword, issue } = require("./_auth");
const fails = new Map(); // limite simples por IP (vale por instância ativa)
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });
  if (!process.env.ADMIN_PASSWORD) return res.status(501).json({ error: "Defina a variável ADMIN_PASSWORD na Vercel." });
  const ip = String(req.headers["x-forwarded-for"] || "?").split(",")[0].trim();
  const rec = fails.get(ip) || { n: 0, t: Date.now() };
  if (Date.now() - rec.t > 600000) { rec.n = 0; rec.t = Date.now() }
  if (rec.n >= 5) return res.status(429).json({ error: "Muitas tentativas. Aguarde 10 minutos." });
  const pw = (req.body && req.body.password) || "";
  if (!checkPassword(pw)) { rec.n++; fails.set(ip, rec); await new Promise(r => setTimeout(r, 900)); return res.status(401).json({ error: "Senha incorreta" }) }
  fails.delete(ip);
  res.status(200).json({ token: issue() });
};
