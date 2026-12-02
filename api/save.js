const { verify } = require("./_auth");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });
  const tok = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!verify(tok)) return res.status(401).json({ error: "Sessão inválida ou expirada" });
  const { GITHUB_TOKEN, GITHUB_REPO, GITHUB_BRANCH, GITHUB_PATH } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_REPO) return res.status(501).json({ error: "Defina GITHUB_TOKEN e GITHUB_REPO na Vercel para publicar pelo editor." });
  const d = req.body && req.body.data;
  if (!d || !d.me || !Array.isArray(d.projects) || !d.skills || !Array.isArray(d.diary) || !Array.isArray(d.timeline)) return res.status(400).json({ error: "Dados inválidos" });
  const content = "window.PORTFOLIO = " + JSON.stringify(d, null, 2) + ";\n";
  if (content.length > 3500000) return res.status(413).json({ error: "Dados grandes demais" });
  const path = GITHUB_PATH || "data.js", url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${path}`;
  const h = { Authorization: "Bearer " + GITHUB_TOKEN, Accept: "application/vnd.github+json", "User-Agent": "portfolio-editor", "Content-Type": "application/json" };
  try {
    const cur = await fetch(url + (GITHUB_BRANCH ? "?ref=" + encodeURIComponent(GITHUB_BRANCH) : ""), { headers: h });
    const sha = cur.ok ? (await cur.json()).sha : undefined;
    const put = await fetch(url, { method: "PUT", headers: h, body: JSON.stringify({ message: "Atualiza portfólio pelo editor", content: Buffer.from(content).toString("base64"), sha, branch: GITHUB_BRANCH || undefined }) });
    if (!put.ok) { const t = await put.text(); return res.status(502).json({ error: "GitHub recusou: " + put.status + " " + t.slice(0, 160) }) }
    res.status(200).json({ ok: true });
  } catch (e) { res.status(502).json({ error: "Falha ao falar com o GitHub" }) }
};
