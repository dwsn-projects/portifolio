(() => {
"use strict";
document.documentElement.classList.add("js");

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtB = s => esc(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
const clone = o => JSON.parse(JSON.stringify(o));
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, v) } catch {} },
  del(k) { try { localStorage.removeItem(k) } catch {} }
};

/* ---------- dados (data.js) ---------- */
const ORIGINAL = clone(window.PORTFOLIO);
let D = clone(ORIGINAL);

const F = { area: null };
const NAV = [["sobre", "Sobre"], ["projetos", "Projetos"], ["habilidades", "Habilidades"], ["analise", "Análise"], ["evolucao", "Evolução"], ["contato", "Contato"]];
const areas = () => [...new Set(D.projects.map(p => p.area))];
const years = () => Math.max(0, new Date().getFullYear() - (+D.me.since || new Date().getFullYear()));
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const diaryMap = () => { const m = {}; (D.diary || []).forEach(e => m[e.date] = (m[e.date] || 0) + 1); return m };
const streak = () => { const m = diaryMap(), d = new Date(); let n = 0; if (!m[dkey(d)]) d.setDate(d.getDate() - 1); while (m[dkey(d)]) { n++; d.setDate(d.getDate() - 1) } return n };
const fmtDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "") };
let tT; function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => t.classList.remove("on"), 2800) }
function scrollToId(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }) }

/* ---------- página ---------- */
function renderPage() {
  const me = D.me, tg = me.target || {};
  document.title = `${me.name} · ${(tg.role || me.role.split("·")[0]).trim()}`;
  $("#brandName").textContent = me.name.split(" ")[0];
  $("#navLinks").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" data-go="${i}">${n}</a>`).join("");

  const initials = me.name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const cv = me.cv ? `<a class="btn ghost" href="${esc(me.cv)}" download>Baixar currículo</a>` : `<button class="btn ghost" id="cvBtn">Baixar currículo</button>`;
  $("#inicio").innerHTML = `
    <div>
      <span class="eyebrow"><span class="dot"></span>${esc(me.status)}</span>
      <h1>${fmtB(me.tagline)}</h1>
      <p class="lead">${esc(me.bio)}</p>
      <div class="cta"><button class="btn" data-go="projetos">Ver projetos</button>${cv}<button class="btn ghost" data-go="contato">Falar comigo</button></div>
    </div>
    <aside class="pcard"><div class="pc-in">
      <div class="pc-head"><div class="avatar">${me.photo ? `<img src="${esc(me.photo)}" alt="Foto de ${esc(me.name)}">` : esc(initials)}</div><div><h2>${esc(me.name)}</h2><div class="role">${esc(me.role)}</div></div></div>
      <dl class="scan">
        <div><dt>Busco</dt><dd>${esc(tg.role || "")}</dd></div>
        <div><dt>Ferramentas</dt><dd class="tg">${(tg.stack || []).map(t => `<span>${esc(t)}</span>`).join("")}</dd></div>
        <div><dt>Experiência</dt><dd>${years()}+ anos com dados fiscais e SAP</dd></div>
        <div><dt>Local</dt><dd>${esc(tg.where || me.city)}</dd></div>
      </dl>
    </div></aside>`;
  const cb = $("#cvBtn"); if (cb) cb.onclick = () => print();

  $("#valBento").innerHTML = (D.value || []).map((v, i) => `<div class="card rv val"><span class="num">0${i + 1}</span><h3>${esc(v.t)}</h3><p>${esc(v.x)}</p></div>`).join("");
  $("#tl").innerHTML = (D.timeline || []).map(t => `<div class="card rv tli"><time>${esc(t.when)}</time><h4>${esc(t.title)}</h4><p>${esc(t.text)}</p></div>`).join("");

  renderProjects();

  const rows = (list, link) => list.map(([n, v]) => `<div class="sk"><span>${esc(n)}</span><span class="tr"><span class="f" style="width:${+v || 0}%"></span></span><b>${+v || 0}</b></div>`).join("");
  $("#skT").innerHTML = rows(D.skills.tools); $("#skF").innerHTML = rows(D.skills.fiscal);

  renderCase(); renderDiary();

  $("#cSub").textContent = me.status + ". Respondo rápido.";
  $("#cLoc").textContent = me.city + ", Brasil.";
  $("#fYear").textContent = `© ${new Date().getFullYear()} ${me.name}`;
  const L = [["E-mail", me.email && "mailto:" + me.email], ["LinkedIn", me.linkedin], ["GitHub", me.github], ["WhatsApp", me.whatsapp && "https://wa.me/" + String(me.whatsapp).replace(/\D/g, "")]].filter(x => x[1]);
  $("#links").innerHTML = L.map(([n, u], i) => `<a class="btn ${i ? "ghost" : ""}" href="${esc(u)}" ${u.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${n}</a>`).join("") || '<span class="mut">Adicione e-mail e LinkedIn em data.js (campo "me") para aparecerem aqui.</span>';
  observe();
}

function renderProjects() {
  $("#sArea").innerHTML = ["Todos", ...areas()].map(a => { const on = a === "Todos" ? !F.area : F.area === a; return `<button class="chip ${on ? "on" : ""}" data-k="${a === "Todos" ? "" : esc(a)}" aria-pressed="${on}">${esc(a)}</button>` }).join("");
  const L = D.projects.filter(p => !F.area || p.area === F.area);
  $("#cards").innerHTML = L.map(p => `<button class="card pc" data-p="${p.id}"><span class="top"><span class="area">${esc(p.area)}</span>${p.featured ? '<span class="star">★ destaque</span>' : ""}</span><h2>${esc(p.title)}</h2>${p.metric && p.metric.v ? `<span class="metric">${esc(p.metric.v)}<small>${esc(p.metric.l)}</small></span>` : ""}<span class="m">${esc(p.problem)}</span><span class="tg">${p.tools.map(t => `<span>${esc(t)}</span>`).join("")}</span><span class="go">Ver detalhes →</span></button>`).join("") || '<div class="empty card">Nenhum projeto nesta área.</div>';
}

function renderDiary() {
  const m = diaryMap(), today = new Date(), dow = today.getDay(), W = 26, start = new Date(today); start.setDate(today.getDate() - ((W - 1) * 7 + dow));
  let h = "";
  for (let i = 0; i < W * 7; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const k = dkey(d), c = m[k] || 0; h += `<i class="${d > today ? "fut" : c >= 3 ? "l3" : c === 2 ? "l2" : c === 1 ? "l1" : ""} ${k === dkey(today) ? "today" : ""}" title="${fmtDate(k)}: ${c} registro${c === 1 ? "" : "s"}"></i>` }
  $("#heat").innerHTML = h;
  const days = Object.keys(m).length, s = streak();
  $("#streak").innerHTML = `<b>${s}</b> dia${s === 1 ? "" : "s"} seguido${s === 1 ? "" : "s"} · <b>${days}</b> no total`;
  $("#feed").innerHTML = [...(D.diary || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(e => `<div class="fe"><time>${fmtDate(e.date)}${e.exemplo ? '<span class="ex">exemplo</span>' : ""}</time><p>${esc(e.text)}</p><div class="tg">${(e.tags || []).map(t => `<span>${esc(t)}</span>`).join("")}</div></div>`).join("") || '<div class="empty">Nenhum registro ainda.</div>';
}

/* ---------- exemplo de análise (dados fictícios) ---------- */
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brlc = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 });
function demoRows() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = ["Petrobras", "Shell", "Ipiranga", "Raízen", "Vibra"], u = ["BA", "SE", "PE", "AL"], p = ["Diesel S10", "Gasolina", "Lubrificante", "Aditivo"], R = [];
  for (let i = 0; i < 120; i++) { const v = +(rnd() * 9000 + 500).toFixed(2); R.push({ f: f[i * 7 % 5], u: u[i * 3 % 4], p: p[i * 5 % 4], v, i: +(v * .18).toFixed(2) }) }
  return R;
}
function renderCase() {
  const c = D.case, el = $("#analise"); if (!c || !c.title) { el.hidden = true; return } el.hidden = false;
  $("#caseT").innerHTML = fmtB(c.title); $("#caseQ").textContent = c.question; $("#caseN").textContent = c.note || "";
  const R = demoRows(), totV = R.reduce((s, r) => s + r.v, 0), totI = R.reduce((s, r) => s + r.i, 0);
  const grp = k => { const o = {}; R.forEach(r => { const x = o[r[k]] = o[r[k]] || { n: 0, v: 0, i: 0 }; x.n++; x.v += r.v; x.i += r.i }); return Object.entries(o) };
  const bf = grp("f").map(([k, x]) => [k, x.i]).sort((a, b) => b[1] - a[1]), bu = grp("u").map(([k, x]) => [k, x.i]).sort((a, b) => b[1] - a[1]), bp = grp("p").map(([k, x]) => [k, x.v / x.n]).sort((a, b) => b[1] - a[1]);
  const top2 = (bf[0][1] + bf[1][1]) / totI * 100, mx = Math.max(...bf.map(x => x[1]));
  $("#caseB").innerHTML = `
    <div class="card kpi rv"><b>${R.length}</b><span>notas analisadas</span></div>
    <div class="card kpi rv"><b>${brlc(totV)}</b><span>valor total das notas</span></div>
    <div class="card kpi rv"><b>${brlc(totI)}</b><span>ICMS destacado</span></div>
    <div class="card kpi rv"><b>${top2.toFixed(0)}%</b><span>do ICMS em 2 fornecedores</span></div>
    <div class="card rv wide"><h3>ICMS por fornecedor</h3>${bf.map(([n, v]) => `<div class="bar static"><span>${esc(n)}</span><span class="tr"><span class="f" style="width:${v / mx * 100}%"></span></span><em>${brl(v)}</em></div>`).join("")}</div>
    <div class="card rv wide concl"><h3>O que isso significa</h3><ul class="ins">
      <li><b>${esc(bf[0][0])}</b> e <b>${esc(bf[1][0])}</b> concentram ${top2.toFixed(0)}% do ICMS. A conferência deve começar por eles.</li>
      <li>A UF <b>${esc(bu[0][0])}</b> é a maior (${(bu[0][1] / totI * 100).toFixed(0)}% do ICMS): vale validar alíquotas nesse estado primeiro.</li>
      <li>O maior valor médio por nota é de <b>${esc(bp[0][0])}</b> (${brl(bp[0][1])}), onde um erro pesa mais.</li></ul></div>`;
}

/* ---------- SQL ---------- */
const SQLQ = [
  { n: "Top fornecedores", sql: "SELECT fornecedor,\n       COUNT(*)  AS notas,\n       SUM(icms) AS icms_total\nFROM notas\nGROUP BY fornecedor\nORDER BY icms_total DESC;",
    run: R => { const o = {}; R.forEach(r => { const x = o[r.f] = o[r.f] || [r.f, 0, 0]; x[1]++; x[2] += r.i }); return { cols: ["fornecedor", "notas", "icms_total"], rows: Object.values(o).sort((a, b) => b[2] - a[2]) } } },
  { n: "Ticket médio por produto", sql: "SELECT produto,\n       ROUND(AVG(valor_nf), 2) AS ticket_medio\nFROM notas\nGROUP BY produto\nORDER BY ticket_medio DESC;",
    run: R => { const o = {}; R.forEach(r => { const x = o[r.p] = o[r.p] || [r.p, 0, 0]; x[1] += r.v; x[2]++ }); return { cols: ["produto", "ticket_medio"], rows: Object.values(o).map(x => [x[0], Math.round(x[1] / x[2] * 100) / 100]).sort((a, b) => b[1] - a[1]) } } },
  { n: "Participação por UF", sql: "SELECT uf,\n       SUM(icms) AS icms,\n       ROUND(100.0 * SUM(icms)\n             / SUM(SUM(icms)) OVER (), 1) AS pct\nFROM notas\nGROUP BY uf\nORDER BY pct DESC;",
    run: R => { const o = {}, t = R.reduce((s, r) => s + r.i, 0); R.forEach(r => o[r.u] = (o[r.u] || 0) + r.i); return { cols: ["uf", "icms", "pct"], rows: Object.entries(o).map(([k, v]) => [k, Math.round(v * 100) / 100, Math.round(v / t * 1000) / 10]).sort((a, b) => b[2] - a[2]) } } },
  { n: "Notas acima do P90", sql: "SELECT fornecedor, uf, produto, valor_nf\nFROM notas\nWHERE valor_nf > (\n  SELECT PERCENTILE_CONT(0.9)\n         WITHIN GROUP (ORDER BY valor_nf)\n  FROM notas)\nORDER BY valor_nf DESC\nLIMIT 8;",
    run: R => { const v = R.map(r => r.v).sort((a, b) => a - b), pos = .9 * (v.length - 1), lo = Math.floor(pos), p90 = v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (pos - lo); return { cols: ["fornecedor", "uf", "produto", "valor_nf"], rows: R.filter(r => r.v > p90).sort((a, b) => b.v - a.v).slice(0, 8).map(r => [r.f, r.u, r.p, r.v]) } } },
  { n: "Maior nota por UF", sql: "WITH ranking AS (\n  SELECT *,\n         ROW_NUMBER() OVER (\n           PARTITION BY uf\n           ORDER BY valor_nf DESC) AS pos\n  FROM notas)\nSELECT uf, fornecedor, produto, valor_nf\nFROM ranking\nWHERE pos = 1\nORDER BY uf;",
    run: R => { const o = {}; R.forEach(r => { if (!o[r.u] || r.v > o[r.u].v) o[r.u] = r }); return { cols: ["uf", "fornecedor", "produto", "valor_nf"], rows: Object.values(o).sort((a, b) => a.u.localeCompare(b.u)).map(r => [r.u, r.f, r.p, r.v]) } } }
];
let SQI = 0, sqT;
const sqlHi = t => esc(t).replace(/\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|DESC|ASC|AS|LIMIT|OVER|PARTITION BY|WITH|WITHIN GROUP)\b/g, '<span class="k">$1</span>').replace(/\b(COUNT|SUM|AVG|ROUND|ROW_NUMBER|PERCENTILE_CONT)\b/g, '<span class="f">$1</span>').replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="n">$1</span>');
function sqlRun(i) {
  SQI = i; const q = SQLQ[i], R = demoRows();
  $$("#sqlTabs .chip").forEach((b, j) => b.classList.toggle("on", j === i));
  $("#sqlCode").innerHTML = sqlHi(q.sql); $("#sqlMeta").innerHTML = '<span class="spin"></span> executando…'; $("#sqlOut").innerHTML = "";
  const t0 = performance.now(), out = q.run(R), ms = performance.now() - t0;
  const fmt = v => typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : esc(v);
  clearTimeout(sqT); sqT = setTimeout(() => {
    $("#sqlMeta").innerHTML = `<b>${out.rows.length}</b> linha(s) · ${ms.toFixed(2)} ms · tabela <code>notas</code> (${R.length} linhas)`;
    $("#sqlOut").innerHTML = `<table><tr>${out.cols.map((c, j) => `<th class="${typeof out.rows[0][j] === "number" ? "r" : ""}">${c}</th>`).join("")}</tr>${out.rows.map(r => `<tr>${r.map(v => `<td class="${typeof v === "number" ? "r" : ""}">${fmt(v)}</td>`).join("")}</tr>`).join("")}</table>`;
  }, reduce ? 0 : 380);
}
$("#sqlTabs").innerHTML = SQLQ.map((q, i) => `<button class="chip" data-q="${i}">${q.n}</button>`).join("");
$("#sqlTabs").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) sqlRun(+b.dataset.q) });
$("#sqlRun").onclick = () => sqlRun(SQI);

/* ---------- interações ---------- */
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); scrollToId(g.dataset.go); return }
  const k = e.target.closest("#sArea [data-k]"); if (k) { F.area = k.dataset.k || null; renderProjects(); return }
  const p = e.target.closest("[data-p]"); if (p) openProject(+p.dataset.p);
});
function openProject(id) {
  const p = D.projects.find(x => x.id === id); if (!p) return;
  const links = [p.demo && ["Ver no ar", p.demo], p.link && ["Ver código", p.link]].filter(Boolean);
  $("#dBody").innerHTML = `<span class="area">${esc(p.area)}</span><h2 style="margin:6px 0 18px;font:700 28px var(--f2);letter-spacing:-.02em">${esc(p.title)}</h2>
    ${p.metric && p.metric.v ? `<div class="metric" style="margin-bottom:14px">${esc(p.metric.v)}<small>${esc(p.metric.l)}</small></div>` : ""}
    <dl><div><dt>Problema</dt><dd>${esc(p.problem)}</dd></div><div><dt>O que eu fiz</dt><dd>${esc(p.method)}</dd></div><div><dt>Resultado</dt><dd>${esc(p.result)}</dd></div><div><dt>Ferramentas</dt><dd class="tg">${p.tools.map(t => `<span>${esc(t)}</span>`).join("")}</dd></div></dl>
    ${links.length ? `<div class="row">${links.map(([n, u]) => `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">${n} ↗</a>`).join("")}</div>` : ""}`;
  const d = $("#dlg"); if (!d.open) d.showModal();
}
$("#dClose").onclick = () => $("#dlg").close();
$("#dlg").addEventListener("click", e => { if (e.target.id === "dlg") e.target.close() });
const setTheme = t => { document.documentElement.dataset.theme = t; store.set("pf:theme", t) };
setTheme(store.get("pf:theme") || (matchMedia("(prefers-color-scheme:light)").matches ? "light" : "dark"));
$("#thm").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

let io;
function observe() {
  if (!("IntersectionObserver" in window)) { $$(".rv").forEach(x => x.classList.add("in")); return }
  io = io || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target) } }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  $$(".rv:not(.in)").forEach(x => io.observe(x));
}
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) $$("#navLinks a").forEach(a => a.classList.toggle("on", a.dataset.go === en.target.id)) }), { rootMargin: "-40% 0px -55% 0px" });
  NAV.forEach(([i]) => { const s = document.getElementById(i); s && spy.observe(s) });
}

/* contato */
$("#frm").onsubmit = e => {
  e.preventDefault();
  if (!D.me.email) { toast("Defina o e-mail em data.js (me.email) para ativar o envio."); return }
  location.href = `mailto:${D.me.email}?subject=${encodeURIComponent("Contato via portfólio: " + $("#fe").value)}&body=${encodeURIComponent($("#fm").value + "\n\n" + $("#fn").value)}`;
};
$("#pdf").onclick = () => print();

/* pré-visualização: só aceita dados vindos da mesma origem (página /admin) */
if (window.parent !== window && /[?&]preview=1/.test(location.search)) {
  addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || e.data.type !== "pf:data" || !e.data.data || !Array.isArray(e.data.data.projects)) return;
    D = e.data.data; renderAll();
  });
}

/* ---------- inicialização ---------- */
function renderAll() { renderPage() }
renderAll(); sqlRun(0);
const hh = location.hash.slice(1); if (NAV.some(n => n[0] === hh)) setTimeout(() => scrollToId(hh), 100);
})();
