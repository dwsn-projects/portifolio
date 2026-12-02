const { verify } = require("./_auth");
const bundle = require("./_editor_bundle");
module.exports = (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ error: "Método não permitido" });
  const tok = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!verify(tok)) return res.status(401).json({ error: "Sessão inválida ou expirada" });
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(bundle);
};
