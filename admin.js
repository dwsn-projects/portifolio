(() => {
const $ = s => document.querySelector(s);
const ses = { get(k) { try { return sessionStorage.getItem(k) } catch { return null } }, set(k, v) { try { sessionStorage.setItem(k, v) } catch {} }, del(k) { try { sessionStorage.removeItem(k) } catch {} } };
try { const t = localStorage.getItem("pf:theme") || (matchMedia("(prefers-color-scheme:light)").matches ? "light" : "dark"); document.documentElement.dataset.theme = t } catch {}
const loginHTML = $("#app").innerHTML;
function showLogin(msg) { $("#app").innerHTML = loginHTML; document.body.classList.remove("editing"); bind(); if (msg) $("#lgErr").textContent = msg }
function logout(msg) { ses.del("pf:tok"); showLogin(msg) }
async function load(token) {
  const r = await fetch("/api/editor", { headers: { Authorization: "Bearer " + token }, cache: "no-store" });
  if (!r.ok) { ses.del("pf:tok"); throw new Error(r.status === 401 ? "Sessão expirada. Entre de novo." : "Não foi possível carregar o editor.") }
  const b = await r.json();
  const st = document.createElement("style"); st.textContent = b.css; document.head.appendChild(st);
  $("#app").innerHTML = b.html; document.body.classList.add("editing");
  new Function("ctx", b.js)({ token, ORIGINAL: JSON.parse(JSON.stringify(window.PORTFOLIO)), logout: m => { st.remove(); logout(typeof m === "string" ? m : "") } });
}
function bind() {
  $("#lgF").addEventListener("submit", async e => {
    e.preventDefault(); const err = $("#lgErr"); err.textContent = "Verificando…";
    try {
      const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("#lgPw").value }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.token) { err.textContent = j.error || "Não foi possível entrar."; return }
      ses.set("pf:tok", j.token); await load(j.token);
    } catch (x) { err.textContent = x.message || "Sem conexão com a API." }
  });
}
bind();
const t = ses.get("pf:tok"); if (t) load(t).catch(e => showLogin(e.message));
})();
