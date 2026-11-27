const { checkPassword, issue } = require("./_auth");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });
  if (!process.env.ADMIN_PASSWORD) return res.status(501).json({ error: "Defina a variável ADMIN_PASSWORD na Vercel." });
  const pw = (req.body && req.body.password) || "";
  if (!checkPassword(pw)) { await new Promise(r => setTimeout(r, 900)); return res.status(401).json({ error: "Senha incorreta" }) }
  res.status(200).json({ token: issue() });
};
