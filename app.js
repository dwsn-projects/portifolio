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

/* ---------- dados (data.js + rascunho do editor) ---------- */
const ORIGINAL = clone(window.PORTFOLIO);
const SIG = (() => { const s = JSON.stringify(ORIGINAL); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h) })();
let D = clone(ORIGINAL);
try { const s = JSON.parse(store.get("pf:data") || "null"); if (s && s.sig === SIG && s.data && Array.isArray(s.data.projects)) D = s.data } catch {}
const persist = () => store.set("pf:data", JSON.stringify({ sig: SIG, data: D }));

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

/* ---------- editor protegido por senha ---------- */
const ed = $("#ed"), ses = { get(k) { try { return sessionStorage.getItem(k) } catch { return null } }, set(k, v) { try { sessionStorage.setItem(k, v) } catch {} }, del(k) { try { sessionStorage.removeItem(k) } catch {} } };
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);
const tok = () => ses.get("pf:tok");
function authed() { return !!tok() || ses.get("pf:loc") === "1" }
let EDTAB = "perfil";
const getP = (o, p) => p.split(".").reduce((a, k) => a == null ? a : a[k], o);
const setP = (o, p, v) => { const ks = p.split("."), l = ks.pop(); ks.reduce((a, k) => a[k], o)[l] = v };
const stat = m => $("#edStat").textContent = m;

function fld(p, l, o = {}) {
  const v = getP(D, p), k = o.k || "text";
  const val = k === "list" ? (v || []).join(", ") : k === "lines" ? (v || []).join("\n") : (v ?? "");
  const a = `data-p="${p}" data-k="${k}"`;
  if (k === "bool") return `<label class="ck"><input type="checkbox" ${a} ${v ? "checked" : ""}> ${l}</label>`;
  const ctl = (o.ta || k === "lines") ? `<textarea ${a} rows="${o.rows || 3}">${esc(val)}</textarea>` : `<input ${a} type="${o.type || "text"}" value="${esc(val)}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ""}>`;
  return `<label class="fl"><span>${l}</span>${ctl}</label>`;
}
const skillRows = g => `<div class="grp">${(D.skills[g] || []).map((r, i) => `<div class="pair"><input data-p="skills.${g}.${i}.0" data-k="text" value="${esc(r[0])}" aria-label="Nome"><input data-p="skills.${g}.${i}.1" data-k="num" type="number" min="0" max="100" value="${+r[1] || 0}" aria-label="Nível"><button class="pill sq" data-act="del-skill" data-g="${g}" data-i="${i}" aria-label="Remover">✕</button></div>`).join("")}<button class="btn ghost sm" data-act="add-skill" data-g="${g}">+ Adicionar</button></div>`;
const TAB = {
  perfil: () => fld("me.name", "Nome") + fld("me.role", "Cargo / subtítulo") + fld("me.city", "Cidade") + fld("me.since", "Ano de início na área", { type: "number" }) + fld("me.status", "Status (aparece no topo)") + fld("me.tagline", "Frase principal (use *asteriscos* para destacar)") + fld("me.bio", "Sobre você", { ta: 1, rows: 4 }) + `<div class="photo-ed"><div class="ph-prev">${D.me.photo ? `<img src="${esc(D.me.photo)}" alt="Foto atual">` : "Sem foto"}</div><div><input type="file" id="phFile" accept="image/*" hidden><button class="btn sm" data-act="pick-photo">Escolher foto</button> <button class="btn ghost sm" data-act="del-photo">Remover</button><p class="mut sm" style="margin:8px 0 0">Use uma foto de rosto. Ela é recortada em quadrado e reduzida automaticamente.</p></div></div>` + fld("me.email", "E-mail") + fld("me.github", "GitHub (URL)") + fld("me.linkedin", "LinkedIn (URL)") + fld("me.whatsapp", "WhatsApp (só números, com 55)"),
  projetos: () => D.projects.map((p, i) => `<details class="it-ed"><summary>${esc(p.title || "Sem título")}</summary>${fld(`projects.${i}.title`, "Título")}${fld(`projects.${i}.area`, "Área")}${fld(`projects.${i}.tools`, "Tecnologias (separe por vírgula)", { k: "list" })}${fld(`projects.${i}.problem`, "Problema", { ta: 1 })}${fld(`projects.${i}.method`, "Método", { ta: 1 })}${fld(`projects.${i}.result`, "Resultado", { ta: 1 })}<div class="two">${fld(`projects.${i}.metric.v`, "Número de destaque", { ph: "−12 h" })}${fld(`projects.${i}.metric.l`, "Legenda", { ph: "por mês" })}</div>${fld(`projects.${i}.link`, "Link do código")}${fld(`projects.${i}.demo`, "Link do projeto no ar")}${fld(`projects.${i}.featured`, "Marcar como destaque", { k: "bool" })}<button class="btn ghost sm" data-act="del-project" data-i="${i}">Remover projeto</button></details>`).join("") + `<button class="btn sm" data-act="add-project">+ Novo projeto</button>`,
  skills: () => `<h4>Ferramentas</h4>${skillRows("tools")}<h4>Domínio fiscal</h4>${skillRows("fiscal")}`,
  diario: () => `<div class="addbox"><b>Novo registro</b><div class="two"><label class="fl"><span>Data</span><input type="date" id="dDate" value="${dkey(new Date())}"></label><label class="fl"><span>Tags</span><input id="dTags" placeholder="SQL, Python"></label></div><textarea id="dText" rows="2" placeholder="O que você estudou ou entregou hoje?"></textarea><button class="btn sm" data-act="add-diary">Adicionar ao diário</button></div>` + D.diary.map((e, i) => `<details class="it-ed"><summary>${esc(e.date)} · ${esc((e.text || "").slice(0, 40))}</summary>${fld(`diary.${i}.date`, "Data", { type: "date" })}${fld(`diary.${i}.text`, "Texto", { ta: 1 })}${fld(`diary.${i}.tags`, "Tags", { k: "list" })}${fld(`diary.${i}.exemplo`, "É um exemplo (mostra selo 'exemplo')", { k: "bool" })}<button class="btn ghost sm" data-act="del-diary" data-i="${i}">Remover</button></details>`).join(""),
  dif: () => `<h4>Vaga que você busca</h4>${fld("me.target.role", "Cargo")}${fld("me.target.stack", "Stack principal (vírgula)", { k: "list" })}${fld("me.target.where", "Local e modelo")}${fld("me.cv", "Arquivo/URL do currículo PDF", { ph: "curriculo.pdf" })}<h4>Por que contratar</h4>${D.value.map((v, i) => `<details class="it-ed"><summary>${esc(v.t)}</summary>${fld(`value.${i}.t`, "Título")}${fld(`value.${i}.x`, "Texto", { ta: 1 })}<button class="btn ghost sm" data-act="del-val" data-i="${i}">Remover</button></details>`).join("")}<button class="btn sm" data-act="add-val">+ Novo cartão</button><h4>Case de análise</h4>${fld("case.title", "Título")}${fld("case.question", "Pergunta de negócio", { ta: 1 })}${fld("case.note", "Observação", { ta: 1 })}`,
  trilha: () => D.timeline.map((t, i) => `<details class="it-ed"><summary>${esc(t.when)} · ${esc(t.title)}</summary>${fld(`timeline.${i}.when`, "Quando")}${fld(`timeline.${i}.title`, "Título")}${fld(`timeline.${i}.text`, "Texto", { ta: 1 })}<button class="btn ghost sm" data-act="del-tl" data-i="${i}">Remover</button></details>`).join("") + `<button class="btn sm" data-act="add-tl">+ Nova etapa</button>`,
  json: () => `<p class="mut sm">Edição avançada de tudo (inclui o tour). Cuidado com a sintaxe.</p><textarea id="jsonBox" spellcheck="false">${esc(JSON.stringify(D, null, 2))}</textarea><button class="btn sm" data-act="apply-json">Aplicar JSON</button>`
};
function edRender() {
  D.me.target = D.me.target || { stack: [] }; D.case = D.case || {}; D.value = D.value || []; 
  D.projects.forEach(p => { p.metric = p.metric || { v: "", l: "" }; p.tools = p.tools || [] });
  const tabs = [["perfil", "Perfil"], ["projetos", "Projetos"], ["skills", "Habilidades"], ["diario", "Diário"], ["dif", "Diferenciais"], ["trilha", "Trajetória"], ["json", "Avançado"]];
  $("#edTabs").innerHTML = tabs.map(([i, n]) => `<button class="chip ${i === EDTAB ? "on" : ""}" data-tab="${i}">${n}</button>`).join("");
  $("#edBody").innerHTML = TAB[EDTAB]();
}
function openEditor() { if (!authed()) { openLogin(); return } $("#edBtn").hidden = false; edRender(); stat(tok() ? "" : "modo local (sem publicar)"); ed.hidden = false }
let dT; const touched = () => { clearTimeout(dT); dT = setTimeout(() => { persist(); renderAll() }, 350) };
ed.addEventListener("input", e => {
  const el = e.target.closest("[data-p]"); if (!el) return;
  const k = el.dataset.k; let v = el.value;
  if (k === "list") v = v.split(",").map(x => x.trim()).filter(Boolean);
  else if (k === "lines") v = v.split("\n").map(x => x.trim()).filter(Boolean);
  else if (k === "num") v = +v || 0;
  else if (k === "bool") v = el.checked;
  else if (el.type === "number") v = +v || 0;
  setP(D, el.dataset.p, v); touched();
});
ed.addEventListener("click", e => {
  const t = e.target.closest("[data-tab]"); if (t) { EDTAB = t.dataset.tab; edRender(); return }
  const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act, i = +b.dataset.i, g = b.dataset.g;
  const open = ed.querySelector("details[open]") ? [...ed.querySelectorAll("details")].findIndex(d => d.open) : -1;
  if (a === "add-project") { D.projects.push({ id: Math.max(0, ...D.projects.map(p => p.id || 0)) + 1, area: "Dados", title: "Novo projeto", tools: [], problem: "", method: "", result: "", metric: { v: "", l: "" }, link: "", demo: "" }) }
  else if (a === "del-project") { if (!confirm("Remover este projeto?")) return; D.projects.splice(i, 1) }
  else if (a === "add-skill") D.skills[g].push(["Nova", 50]);
  else if (a === "del-skill") D.skills[g].splice(i, 1);
  else if (a === "add-diary") { const text = $("#dText").value.trim(); if (!text) { $("#edErr").textContent = "Escreva o texto do registro."; return } D.diary.unshift({ date: $("#dDate").value || dkey(new Date()), text, tags: $("#dTags").value.split(",").map(x => x.trim()).filter(Boolean) }); toast("Registro adicionado.") }
  else if (a === "del-diary") D.diary.splice(i, 1);
  else if (a === "pick-photo") { $("#phFile").click(); return }
  else if (a === "del-photo") D.me.photo = "";
  else if (a === "add-val") D.value.push({ t: "Novo diferencial", x: "" });
  else if (a === "del-val") D.value.splice(i, 1);
  else if (a === "add-tl") D.timeline.push({ when: "Ano", title: "Nova etapa", text: "" });
  else if (a === "del-tl") D.timeline.splice(i, 1);
  else if (a === "apply-json") {
    try { const o = JSON.parse($("#jsonBox").value); if (!o.me || !Array.isArray(o.projects) || !o.skills || !Array.isArray(o.diary) || !Array.isArray(o.timeline)) throw new Error("Faltam blocos: me, projects, skills, diary, timeline."); if (!Array.isArray(o.tour)) o.tour = ORIGINAL.tour; if (!Array.isArray(o.typed)) o.typed = ORIGINAL.typed; D = o; toast("Aplicado.") } catch (err) { $("#edErr").textContent = "JSON inválido: " + err.message; return }
  } else return;
  $("#edErr").textContent = ""; persist(); renderAll(); edRender();
  if (open >= 0) { const d = ed.querySelectorAll("details")[Math.min(open, ed.querySelectorAll("details").length - 1)]; if (d && a.startsWith("add")) d.open = true }
});
function fileToAvatar(file) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const S = 480, c = document.createElement("canvas"); c.width = c.height = S; const m = Math.min(im.width, im.height); c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) * .25, m, m, 0, 0, S, S); ok(c.toDataURL("image/jpeg", .86)) }; im.onerror = no; im.src = r.result };
    r.onerror = no; r.readAsDataURL(file);
  });
}
ed.addEventListener("change", async e => {
  if (e.target.id !== "phFile" || !e.target.files[0]) return;
  try { D.me.photo = await fileToAvatar(e.target.files[0]); persist(); renderAll(); edRender(); toast("Foto atualizada. Clique em Publicar para colocar no ar.") }
  catch { $("#edErr").textContent = "Não consegui ler essa imagem. Tente um JPG ou PNG." }
});
$("#edBtn").onclick = openEditor;
$("#edHelp").onclick = () => $("#hp").showModal(); $("#hpX").onclick = () => $("#hp").close(); $("#edX").onclick = () => ed.hidden = true;
$("#edDown").onclick = () => {
  const blob = new Blob(["window.PORTFOLIO = " + JSON.stringify(D, null, 2) + ";\n"], { type: "text/javascript" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "data.js"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("#edReset").onclick = () => { if (confirm("Descartar as edições não publicadas?")) { store.del("pf:data"); D = clone(ORIGINAL); renderAll(); edRender(); toast("Restaurado ao que está publicado.") } };
$("#edOut").onclick = () => { ses.del("pf:tok"); ses.del("pf:loc"); ed.hidden = true; $("#edBtn").hidden = true; toast("Sessão encerrada.") };
$("#edPub").onclick = async () => {
  if (!tok()) { $("#edErr").textContent = "Publicar exige entrar com a senha no site publicado. Use 'Baixar data.js' no modo local."; return }
  const b = $("#edPub"); b.disabled = true; stat("Publicando…"); $("#edErr").textContent = "";
  try {
    const r = await fetch("/api/save", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok() }, body: JSON.stringify({ data: D }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { stat("Publicado! O site atualiza em cerca de 1 minuto."); toast("Publicado com sucesso.") }
    else if (r.status === 401) { ses.del("pf:tok"); stat(""); $("#edErr").textContent = "Sessão expirou. Entre de novo."; ed.hidden = true; openLogin() }
    else if (r.status === 501) { stat(""); $("#edErr").textContent = "Falta configurar a publicação automática."; $("#hp").showModal() }
    else { stat(""); $("#edErr").textContent = j.error || "Não foi possível publicar." }
  } catch { stat(""); $("#edErr").textContent = "Sem conexão com a API." }
  b.disabled = false;
};
/* login */
const lg = $("#lg");
function openLogin() { $("#lgErr").textContent = ""; $("#lgPw").value = ""; if (!lg.open) lg.showModal(); $("#lgPw").focus() }
$("#lgX").onclick = () => lg.close();
$("#lgF").addEventListener("submit", async e => {
  e.preventDefault(); const err = $("#lgErr"); err.textContent = "Verificando…";
  try {
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: $("#lgPw").value }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.token) { ses.set("pf:tok", j.token); lg.close(); openEditor() }
    else if (r.status === 404 && LOCAL) { ses.set("pf:loc", "1"); lg.close(); openEditor() }
    else err.textContent = j.error || "Não foi possível entrar.";
  } catch { if (LOCAL) { ses.set("pf:loc", "1"); lg.close(); openEditor() } else err.textContent = "Sem conexão com a API." }
});
/* entradas discretas: Ctrl/Cmd+Shift+E ou 5 cliques no © do rodapé */
let fc = 0, fT; $("#fYear").addEventListener("click", () => { fc++; clearTimeout(fT); fT = setTimeout(() => fc = 0, 1500); if (fc >= 5) { fc = 0; openEditor() } });
if (authed()) $("#edBtn").hidden = false;
if (location.hash === "#edit") history.replaceState(null, "", location.pathname + location.search);



document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") { e.preventDefault(); openEditor() } });

/* ---------- inicialização ---------- */
function renderAll() { renderPage() }
renderAll(); sqlRun(0);
const hh = location.hash.slice(1); if (NAV.some(n => n[0] === hh)) setTimeout(() => scrollToId(hh), 100);
})();
