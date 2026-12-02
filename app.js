(() => {
"use strict";
document.documentElement.classList.add("js");

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtB = s => esc(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const clone = o => JSON.parse(JSON.stringify(o));
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k) } catch { return null } },
  set(k, v) { try { localStorage.setItem(k, v) } catch {} },
  del(k) { try { localStorage.removeItem(k) } catch {} }
};

/* ---------- dados (data.js + edições locais do modo editor) ---------- */
const ORIGINAL = clone(window.PORTFOLIO);
const SIG = (() => { const s = JSON.stringify(ORIGINAL); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h) })();
let D = clone(ORIGINAL);
try { const s = JSON.parse(store.get("pf:data") || "null"); if (s && s.sig === SIG && s.data && Array.isArray(s.data.projects)) D = s.data } catch {}
const persist = () => store.set("pf:data", JSON.stringify({ sig: SIG, data: D }));

const F = { area: null, tool: null };
const COL = ["#3b82f6", "#7db4ff", "#f5b942", "#64748b", "#34d399", "#a5b4fc"];
const NAV = [["inicio", "Início"], ["case", "Case"], ["sql", "SQL"], ["projetos", "Projetos"], ["habilidades", "Stack"], ["evolucao", "Evolução"], ["lab", "Laboratório"], ["contato", "Contato"]];
const ALLSEC = ["valor", "trajetoria"];
const areas = () => [...new Set(D.projects.map(p => p.area))];
const allTools = () => [...new Set(D.projects.flatMap(p => p.tools))].sort((a, b) => a.localeCompare(b));
const filtered = () => D.projects.filter(p => (!F.area || p.area === F.area) && (!F.tool || p.tools.includes(F.tool)));
const count = arr => { const o = {}; arr.forEach(x => o[x] = (o[x] || 0) + 1); return Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) };
const years = () => Math.max(0, new Date().getFullYear() - (+D.me.since || new Date().getFullYear()));

/* datas do diário */
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const diaryMap = () => { const m = {}; (D.diary || []).forEach(e => m[e.date] = (m[e.date] || 0) + 1); return m };
const streak = () => {
  const m = diaryMap(); const d = new Date(); let n = 0;
  if (!m[dkey(d)]) d.setDate(d.getDate() - 1);
  while (m[dkey(d)]) { n++; d.setDate(d.getDate() - 1) }
  return n;
};
const fmtDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "") };

/* ---------- feedback ---------- */
let tT; function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => t.classList.remove("on"), 2800) }
function scrollToId(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }) }

/* contagem animada */
const cur = new WeakMap();
function tween(el, to, suffix = "") {
  const from = cur.get(el) ?? 0; cur.set(el, to);
  if (reduce || from === to) { el.textContent = to + suffix; return }
  const t0 = performance.now(), dur = 700;
  (function f(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e) + suffix; if (k < 1) requestAnimationFrame(f) })(t0);
}

/* ---------- renderização estática (muda só quando os dados mudam) ---------- */
function renderStatic() {
  const me = D.me;
  document.title = `${me.name} · ${me.role.split("·")[0].trim()}`;
  $("#brandName").textContent = me.name.split(" ")[0];
  $("#navLinks").innerHTML = NAV.map(([i, n]) => `<a href="#${i}" data-go="${i}">${n}</a>`).join("");

  const initials = me.name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const bars = (() => { const m = diaryMap(), d = new Date(), a = []; for (let i = 13; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); a.push(m[dkey(x)] || 0) } const mx = Math.max(1, ...a); return a.map(v => `<i style="height:${Math.max(8, v / mx * 100)}%;opacity:${v ? 1 : .25}"></i>`).join("") })();
  const tools = allTools(); const mq = tools.concat(tools).map(t => `<span>${esc(t)}</span>`).join("");
  const tg = me.target || {};
  const cv = me.cv ? `<a class="btn ghost" href="${esc(me.cv)}" download>Baixar currículo (PDF)</a>` : `<button class="btn ghost" id="cvBtn">Baixar currículo (PDF)</button>`;
  $("#inicio").innerHTML = `
    <div>
      <span class="eyebrow"><span class="dot"></span>${esc(me.status)}</span>
      <h1>${fmtB(me.tagline)}</h1>
      <p class="lead">${esc(me.bio)}</p>
      <div class="term" aria-hidden="true"><div class="term-h"><i></i><i></i><i></i></div><div class="term-b" id="typed"></div></div>
      <div class="cta">
        <button class="btn" data-go="case">Ver case de análise →</button>
        <button class="btn ghost" data-go="projetos">Projetos</button>
        ${cv}
        <button class="btn ghost" id="tourBtn">Tour de 1 minuto</button>
      </div>
      <div class="marquee" aria-hidden="true"><div>${mq}</div></div>
    </div>
    <div class="pcard"><div class="pc-in spot" id="pcIn">
      <div class="pc-head"><div class="avatar">${me.photo ? `<img src="${esc(me.photo)}" alt="Foto de ${esc(me.name)}">` : esc(initials)}</div><div><h2>${esc(me.name)}</h2><div class="role">${esc(me.role)}</div></div></div>
      <dl class="scan">
        <div><dt>Busco</dt><dd>${esc(tg.role || "")}</dd></div>
        <div><dt>Stack</dt><dd class="tg">${(tg.stack || []).map(t => `<span>${esc(t)}</span>`).join("")}</dd></div>
        <div><dt>Onde</dt><dd>${esc(tg.where || me.city)}</dd></div>
        <div><dt>Experiência</dt><dd>${years()}+ anos com dados fiscais e SAP</dd></div>
      </dl>
      <div class="spark" title="Atividade dos últimos 14 dias">${bars}</div>
      <div class="role" style="margin-top:6px">${streak()} dia(s) seguido(s) de estudo registrado</div>
    </div></div>`;
  startTyping();
  $("#tourBtn").onclick = () => tour(0);
  const cb = $("#cvBtn"); if (cb) cb.onclick = () => print();
  tiltCard();

  $("#cSub").textContent = me.status + ". Respondo rápido.";
  $("#cLoc").textContent = me.city + ", Brasil.";
  $("#fYear").textContent = `© ${new Date().getFullYear()} ${me.name}`;

  $("#valBento").innerHTML = (D.value || []).map((v, i) => `<div class="card rv spot val"><span class="num">0${i + 1}</span><h3>${esc(v.t)}</h3><p>${esc(v.x)}</p></div>`).join("");
  $("#steps").innerHTML = (D.process || []).map((x, i) => `<li><b>${i + 1}</b><span>${esc(x)}</span></li>`).join("");

  /* skills */
  const skRows = (list, link) => list.map(([n, v]) => `<${link ? "button" : "div"} class="sk ${link ? "" : "static"}" ${link ? `data-sk="${esc(n)}" title="Ver projetos com ${esc(n)}"` : ""}><span>${esc(n)}</span><span class="tr"><span class="f" style="width:${+v || 0}%"></span></span><b>${+v || 0}%</b></${link ? "button" : "div"}>`).join("");
  $("#skT").innerHTML = skRows(D.skills.tools, true);
  $("#skF").innerHTML = skRows(D.skills.fiscal, false);
  $("#radar").innerHTML = radar(D.skills.radar);

  /* diário */
  renderDiary();

  /* trajetória */
  $("#tl").innerHTML = D.timeline.map(t => `<div class="it rv"><time>${esc(t.when)}</time><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div>`).join("");

  /* contato */
  const L = [["GitHub", me.github], ["LinkedIn", me.linkedin], ["E-mail", me.email && "mailto:" + me.email], ["WhatsApp", me.whatsapp && "https://wa.me/" + String(me.whatsapp).replace(/\D/g, "")]].filter(x => x[1]);
  $("#links").innerHTML = L.map(([n, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("") || '<span class="mut">Preencha seus links em data.js (campo "me") para exibi-los aqui.</span>';
  observe();
}

const brlc = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 });
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
function demoRows() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = ["Petrobras", "Shell", "Ipiranga", "Raízen", "Vibra"], u = ["BA", "SE", "PE", "AL"], p = ["Diesel S10", "Gasolina", "Lubrificante", "Aditivo"], R = [];
  for (let i = 0; i < 120; i++) { const v = +(rnd() * 9000 + 500).toFixed(2); R.push({ f: f[i * 7 % 5], u: u[i * 3 % 4], p: p[i * 5 % 4], v, i: +(v * .18).toFixed(2) }) }
  return R;
}
function renderCase() {
  const c = D.case, el = $("#case"); if (!c) { el.hidden = true; return } el.hidden = false;
  $("#caseT").textContent = c.title; $("#caseQ").textContent = c.question; $("#caseN").textContent = c.note || "";
  const ALL = demoRows(), ufs = [...new Set(ALL.map(r => r.u))].sort();
  chips($("#caseF"), ufs, "cuf", "UF");
  const R = F.cuf ? ALL.filter(r => r.u === F.cuf) : ALL;
  const grp = (rows, k) => { const o = {}; rows.forEach(r => { const x = o[r[k]] = o[r[k]] || { n: 0, v: 0, i: 0 }; x.n++; x.v += r.v; x.i += r.i }); return Object.entries(o) };
  const totV = R.reduce((s, r) => s + r.v, 0), totI = R.reduce((s, r) => s + r.i, 0), totAll = ALL.reduce((s, r) => s + r.i, 0);
  const bf = grp(R, "f").map(([k, x]) => [k, x.i]).sort((a, b) => b[1] - a[1]);
  const bu = grp(ALL, "u").map(([k, x]) => [k, x.i]).sort((a, b) => b[1] - a[1]);
  const bp = grp(R, "p").map(([k, x]) => [k, x.v / x.n]).sort((a, b) => b[1] - a[1]);
  const top2 = bf.slice(0, 2), top2s = top2.reduce((s, x) => s + x[1], 0) / (totI || 1) * 100, mx = a => Math.max(1, ...a.map(x => x[1]));
  const barS = a => a.map(([n, v]) => `<div class="bar static"><span>${esc(n)}</span><span class="tr"><span class="f" style="width:${v / mx(a) * 100}%"></span></span><em>${brl(v)}</em></div>`).join("");
  const barU = a => a.map(([n, v]) => `<button class="bar ${F.cuf === n ? "on" : ""} ${F.cuf && F.cuf !== n ? "dim" : ""}" data-k="cuf" data-v="${esc(n)}"><span>${esc(n)}</span><span class="tr"><span class="f" style="width:${v / mx(a) * 100}%"></span></span><em>${(v / totAll * 100).toFixed(1)}%</em></button>`).join("");
  const scope = F.cuf ? `na UF <b>${esc(F.cuf)}</b>` : "em todas as UFs";
  $("#caseB").innerHTML = `
    <div class="card kpi spot c-t"><b>${R.length}</b><span>notas de entrada ${F.cuf ? "(" + esc(F.cuf) + ")" : "analisadas"}</span></div>
    <div class="card kpi spot c-y"><b>${brlc(totV)}</b><span>valor total das notas</span></div>
    <div class="card kpi spot c-r"><b>${brlc(totI)}</b><span>ICMS destacado (18%)</span></div>
    <div class="card kpi spot c-v"><b>${top2s.toFixed(0)}%</b><span>do ICMS nos 2 maiores fornecedores</span></div>
    <div class="card spot wide"><h3>ICMS por fornecedor ${F.cuf ? "· " + esc(F.cuf) : ""}</h3>${barS(bf)}</div>
    <div class="card spot wide"><h3>Participação do ICMS por UF</h3>${barU(bu)}</div>
    <div class="card spot full concl"><h3>Conclusão e recomendação</h3><ul class="ins">
      <li><b>${esc(top2[0][0])}</b> e <b>${esc((top2[1] || top2[0])[0])}</b> concentram ${top2s.toFixed(1)}% do ICMS ${scope}. A conferência por amostragem deve começar por eles.</li>
      <li>${F.cuf ? `A UF <b>${esc(F.cuf)}</b> representa ${(totI / totAll * 100).toFixed(1)}% do ICMS total.` : `A UF <b>${esc(bu[0][0])}</b> responde por ${(bu[0][1] / totAll * 100).toFixed(1)}% do ICMS: vale validar alíquotas e DIFAL nesse estado primeiro.`}</li>
      <li>O maior ticket médio ${scope} é de <b>${esc(bp[0][0])}</b> (${brl(bp[0][1])} por nota), onde um erro unitário pesa mais.</li></ul></div>`;
  $$("#caseB .card").forEach(x => x.classList.add("in"));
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
  $("#sqlCode").innerHTML = sqlHi(q.sql);
  $("#sqlMeta").innerHTML = '<span class="spin"></span> executando…'; $("#sqlOut").innerHTML = "";
  const t0 = performance.now(), out = q.run(R), ms = performance.now() - t0;
  const fmt = v => typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : esc(v);
  clearTimeout(sqT); sqT = setTimeout(() => {
    $("#sqlMeta").innerHTML = `<b>${out.rows.length}</b> linha(s) · ${ms.toFixed(2)} ms · tabela <code>notas</code> (${R.length} linhas)`;
    $("#sqlOut").innerHTML = `<table><tr>${out.cols.map((c, j) => `<th class="${typeof out.rows[0][j] === "number" ? "r" : ""}">${c}</th>`).join("")}</tr>${out.rows.map(r => `<tr>${r.map(v => `<td class="${typeof v === "number" ? "r" : ""}">${fmt(v)}</td>`).join("")}</tr>`).join("")}</table>`;
  }, reduce ? 0 : 420);
}
function initSql() {
  $("#sqlTabs").innerHTML = SQLQ.map((q, i) => `<button class="chip" data-q="${i}">${q.n}</button>`).join("");
  $("#sqlTabs").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) sqlRun(+b.dataset.q) });
  $("#sqlRun").onclick = () => sqlRun(SQI); sqlRun(0);
}

function radar(rows) {
  const n = rows.length; if (n < 3) return "";
  const cx = 210, cy = 170, R = 112, pt = (i, k) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k] };
  const ring = k => `<polygon class="ring" points="${rows.map((_, i) => pt(i, k).join(",")).join(" ")}"/>`;
  const shape = rows.map(([, v], i) => pt(i, Math.min(100, +v || 0) / 100).join(",")).join(" ");
  const dots = rows.map(([, v], i) => { const [x, y] = pt(i, Math.min(100, +v || 0) / 100); return `<circle cx="${x}" cy="${y}" r="4"/>` }).join("");
  const axes = rows.map((_, i) => { const [x, y] = pt(i, 1); return `<line class="axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>` }).join("");
  const labels = rows.map(([l, v], i) => { const [x, y] = pt(i, 1.2); const c = Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n); return `<text x="${x}" y="${y + 4}" text-anchor="${Math.abs(c) < .25 ? "middle" : c > 0 ? "start" : "end"}">${esc(l)} ${+v || 0}</text>` }).join("");
  return `<svg viewBox="0 0 420 340" role="img" aria-label="Radar de competências: ${rows.map(r => r[0] + " " + r[1]).join(", ")}">${[.25, .5, .75, 1].map(ring).join("")}${axes}<polygon class="shape" points="${shape}"/>${dots}${labels}</svg>`;
}

function renderDiary() {
  const m = diaryMap(), today = new Date(), dow = today.getDay(), W = 26;
  const start = new Date(today); start.setDate(today.getDate() - ((W - 1) * 7 + dow));
  let h = "";
  for (let i = 0; i < W * 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = dkey(d), c = m[k] || 0, fut = d > today;
    h += `<i class="${fut ? "fut" : c >= 3 ? "l3" : c === 2 ? "l2" : c === 1 ? "l1" : ""} ${k === dkey(today) ? "today" : ""}" title="${fmtDate(k)}: ${c} registro${c === 1 ? "" : "s"}"></i>`;
  }
  $("#heat").innerHTML = h;
  const days = Object.keys(m).length, s = streak();
  $("#streak").innerHTML = `<b>${s}</b> dia${s === 1 ? "" : "s"} seguido${s === 1 ? "" : "s"} · <b>${days}</b> dia${days === 1 ? "" : "s"} no total`;
  const list = [...(D.diary || [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  $("#feed").innerHTML = list.map(e => `<div class="fe"><time>${fmtDate(e.date)}${e.exemplo ? '<span class="ex">exemplo</span>' : ""}</time><p>${esc(e.text)}</p><div class="tg">${(e.tags || []).map(t => `<span>${esc(t)}</span>`).join("")}</div></div>`).join("") || '<div class="empty">Nenhum registro ainda. Comece hoje.</div>';
}

/* ---------- renderização reativa (filtros) ---------- */
function chips(el, list, key, label) {
  el.innerHTML = (label ? `<small>${label}</small>` : "") + list.map(x => `<button class="chip ${F[key] === x ? "on" : ""}" data-k="${key}" data-v="${esc(x)}" aria-pressed="${F[key] === x}">${esc(x)}</button>`).join("");
}
function bars(el, rows, key) {
  const m = Math.max(1, ...rows.map(r => r[1]));
  el.innerHTML = rows.map(([k, v]) => `<button class="bar ${F[key] === k ? "on" : ""} ${F[key] && F[key] !== k ? "dim" : ""}" data-k="${key}" data-v="${esc(k)}"><span>${esc(k)}</span><span class="tr"><span class="f" style="width:${v / m * 100}%"></span></span><em>${v}</em></button>`).join("") || '<div class="empty">Nenhum dado neste filtro.</div>';
}
function render() {
  renderCase();
  const L = filtered();
  chips($("#sArea"), areas(), "area", "Área");
  chips($("#sTool"), allTools(), "tool", "Tecnologia");
  tween($("#k1"), years(), "+"); tween($("#k2"), L.length);
  tween($("#k3"), new Set(L.flatMap(p => p.tools)).size); tween($("#k4"), Object.keys(diaryMap()).length);
  bars($("#chTool"), count(L.flatMap(p => p.tools)).slice(0, 8), "tool");
  const ar = count(L.map(p => p.area)), tot = L.length || 1; let acc = 0;
  $("#donut").style.background = L.length ? `conic-gradient(${ar.map(([, v], i) => { const s = acc; acc += v / tot * 100; return `${COL[i % 6]} ${s}% ${acc}%` }).join(",")})` : "var(--card2)";
  $("#legend").innerHTML = ar.map(([k, v], i) => `<button class="${F.area === k ? "on" : ""}" data-k="area" data-v="${esc(k)}"><i style="background:${COL[i % 6]}"></i>${esc(k)}: ${v}</button>`).join("");
  $("#cards").innerHTML = L.map(p => `<button class="card pc spot rv in" data-p="${p.id}"><span class="top"><span class="area">${esc(p.area)}</span>${p.featured ? '<span class="star">★ destaque</span>' : ""}</span><h2>${esc(p.title)}</h2>${p.metric && p.metric.v ? `<span class="metric">${esc(p.metric.v)}<small>${esc(p.metric.l)}</small></span>` : ""}<span class="m">${esc(p.method)}</span><span class="tg">${p.tools.map(t => `<span>${esc(t)}</span>`).join("")}</span><span class="go">Ver problema, método e resultado →</span></button>`).join("") || '<div class="empty card">Nenhum projeto com esse filtro. Clique em "Limpar filtros".</div>';
}

/* ---------- interações ---------- */
document.addEventListener("click", e => {
  const g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); scrollToId(g.dataset.go); return }
  const k = e.target.closest("[data-k]"); if (k) { const key = k.dataset.k, v = k.dataset.v; F[key] = F[key] === v ? null : v; render(); return }
  const s = e.target.closest("[data-sk]"); if (s) { const n = s.dataset.sk; F.tool = allTools().includes(n) ? n : null; F.area = null; render(); if (!F.tool) toast(`Ainda não há projeto público com ${n}.`); scrollToId("projetos"); return }
  const p = e.target.closest("[data-p]"); if (p) openProject(+p.dataset.p);
});
$("#clr").onclick = () => { F.area = F.tool = F.cuf = null; render() };
function openProject(id) {
  const p = D.projects.find(x => x.id === id); if (!p) return;
  const links = [p.demo && ["Ver no ar", p.demo], p.link && ["Código", p.link]].filter(Boolean);
  $("#dBody").innerHTML = `<span class="area">${esc(p.area)}</span><h2 style="margin:6px 0 18px;font-size:30px">${esc(p.title)}</h2>
    ${p.metric && p.metric.v ? `<div class="metric" style="margin-bottom:14px">${esc(p.metric.v)}<small>${esc(p.metric.l)}</small></div>` : ""}
    <dl><div><dt>Problema</dt><dd>${esc(p.problem)}</dd></div><div><dt>Método</dt><dd>${esc(p.method)}</dd></div><div><dt>Resultado</dt><dd>${esc(p.result)}</dd></div><div><dt>Stack</dt><dd class="tg">${p.tools.map(t => `<span>${esc(t)}</span>`).join("")}</dd></div></dl>
    ${links.length ? `<div class="row">${links.map(([n, u]) => `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">${n} ↗</a>`).join("")}</div>` : ""}`;
  const d = $("#dlg"); if (!d.open) d.showModal();
}
$("#dClose").onclick = () => $("#dlg").close();
["dlg", "pal"].forEach(id => $("#" + id).addEventListener("click", e => { if (e.target.id === id) e.target.close() }));

/* tema */
const setTheme = t => { document.documentElement.dataset.theme = t; store.set("pf:theme", t) };
setTheme(store.get("pf:theme") || (matchMedia("(prefers-color-scheme:light)").matches ? "light" : "dark"));
const toggleTheme = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
$("#thm").onclick = toggleTheme;

/* efeitos de ponteiro */
const glow = $("#glow");
document.addEventListener("pointermove", e => {
  glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  const s = e.target.closest && e.target.closest(".spot");
  if (s) { const r = s.getBoundingClientRect(); s.style.setProperty("--mx", e.clientX - r.left + "px"); s.style.setProperty("--my", e.clientY - r.top + "px") }
}, { passive: true });
function tiltCard() {
  const c = $("#pcIn"); if (!c || reduce || !matchMedia("(hover:hover)").matches) return;
  c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)` });
  c.addEventListener("pointerleave", () => c.style.transform = "");
}

/* digitação do terminal */
let typeTimer;
function startTyping() {
  clearTimeout(typeTimer); const el = $("#typed"), L = D.typed && D.typed.length ? D.typed : ["SELECT 1;"];
  if (reduce) { el.innerHTML = `<b>&gt;</b> ${esc(L[0])}`; return }
  let q = 0, i = 0, del = false;
  (function s() {
    const t = L[q];
    el.innerHTML = `<b>&gt;</b> ${esc(t.slice(0, i))}<u></u>`;
    if (!del && i === t.length) { del = true; typeTimer = setTimeout(s, 2200); return }
    if (del && i === 0) { del = false; q = (q + 1) % L.length }
    i += del ? -1 : 1; typeTimer = setTimeout(s, del ? 14 : 34);
  })();
}

/* revelar ao rolar + scrollspy */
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

/* tour para recrutadores */
let ti = -1;
function tour(n) {
  ti = n; const el = $("#tour");
  if (n >= D.tour.length) { ti = -1; el.classList.remove("on"); return }
  scrollToId(D.tour[n][0]);
  $("#tTxt").textContent = `(${n + 1}/${D.tour.length}) ${D.tour[n][1]}`;
  $("#tNext").textContent = n === D.tour.length - 1 ? "Concluir" : "Próximo";
  el.classList.add("on");
}
$("#tNext").onclick = () => tour(ti + 1); $("#tEnd").onclick = () => tour(999);

/* ---------- laboratório de CSV ---------- */
let DS = null;
function parseCSV(txt) {
  txt = txt.replace(/^﻿/, ""); const first = txt.split(/\r?\n/)[0];
  const d = [";", "\t", ","].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let r = [], c = "", q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"' && txt[i + 1] === '"') { c += '"'; i++ } else if (ch === '"') q = false; else c += ch }
    else if (ch === '"') q = true;
    else if (ch === d) { r.push(c); c = "" }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && txt[i + 1] === "\n") i++; r.push(c); rows.push(r); r = []; c = "" }
    else c += ch;
  }
  if (c || r.length) { r.push(c); rows.push(r) }
  return rows.filter(x => x.some(v => v.trim() !== ""));
}
const num = v => { v = String(v ?? "").trim().replace(/[R$\s%]/g, ""); if (!v) return NaN; if (v.includes(",") && v.includes(".")) v = v.replace(/\./g, "").replace(",", "."); else if (v.includes(",")) v = v.replace(",", "."); return /^-?\d+(\.\d+)?$/.test(v) ? +v : NaN };
const nf = v => v.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

function labLoad(txt) {
  const rows = parseCSV(txt);
  if (rows.length < 2) { toast("Não encontrei dados. Use um CSV com cabeçalho na primeira linha."); return }
  const h = rows[0].map((x, i) => x.trim() || "coluna_" + (i + 1)), b = rows.slice(1);
  const types = h.map((_, i) => { const vals = b.map(r => r[i]).filter(v => v !== undefined && v.trim() !== ""); return vals.length && vals.filter(v => !isNaN(num(v))).length / vals.length > .8 ? "num" : "txt" });
  DS = { h, b, types };
  const cells = b.length * h.length, emptyBy = h.map((_, i) => b.filter(r => (r[i] || "").trim() === "").length), empty = emptyBy.reduce((a, c) => a + c, 0);
  DS.empty = empty / cells; DS.emptyBy = emptyBy;
  $("#labOut").hidden = false;
  $("#l1").textContent = b.length.toLocaleString("pt-BR"); $("#l2").textContent = h.length; $("#l3").textContent = (DS.empty * 100).toFixed(1) + "%";
  const nu = h.map((x, i) => [x, i]).filter(([, i]) => types[i] === "num"), tx = h.map((x, i) => [x, i]).filter(([, i]) => types[i] === "txt");
  $("#l4").textContent = nu.length;
  $("#cCat").innerHTML = (tx.length ? tx : h.map((x, i) => [x, i])).map(([x, i]) => `<option value="${i}">Agrupar por: ${esc(x)}</option>`).join("");
  $("#cMet").innerHTML = nu.map(([x, i]) => `<option value="${i}">Métrica: ${esc(x)}</option>`).join("") || '<option value="-1">Sem coluna numérica</option>';
  $("#prev").innerHTML = `<table><tr>${h.map((x, i) => `<th>${esc(x)} <small class="mut">(${types[i] === "num" ? "número" : "texto"})</small></th>`).join("")}</tr>${b.slice(0, 8).map(r => `<tr>${h.map((_, i) => `<td>${esc(r[i] || "")}</td>`).join("")}</tr>`).join("")}</table>`;
  labChart(); $("#labOut").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
}
function labChart() {
  if (!DS) return;
  const c = +$("#cCat").value, m = +$("#cMet").value, a = $("#cAgg").value, g = {};
  DS.b.forEach(r => { const k = (r[c] || "").trim() || "(vazio)"; const v = m >= 0 ? num(r[m]) : NaN; g[k] = g[k] || { s: 0, n: 0, k: 0 }; g[k].n++; if (!isNaN(v)) { g[k].s += v; g[k].k++ } });
  const useCnt = a === "cnt" || m < 0;
  const all = Object.entries(g).map(([k, o]) => [k, useCnt ? o.n : a === "sum" ? o.s : (o.k ? o.s / o.k : 0)]).sort((x, y) => y[1] - x[1]);
  const rows = all.slice(0, 10).map(([k, v]) => [k, Math.round(v * 100) / 100]);
  const mx = Math.max(1, ...rows.map(r => Math.abs(r[1])));
  $("#labChart").innerHTML = rows.map(([k, v]) => `<div class="bar static"><span title="${esc(k)}">${esc(k)}</span><span class="tr"><span class="f" style="width:${Math.max(0, v) / mx * 100}%"></span></span><em>${nf(v)}</em></div>`).join("");
  /* insights */
  const I = [], total = all.reduce((s, r) => s + r[1], 0), colName = DS.h[c];
  if (all.length > 1 && total > 0 && all[0][1] > 0 && a !== "avg") I.push(`<b>${esc(all[0][0])}</b> lidera em "${esc(colName)}" com ${nf(all[0][1])}, ${(all[0][1] / total * 100).toFixed(1)}% do total entre ${all.length} grupos.`);
  if (a === "avg" && all.length > 1) I.push(`A maior média por "${esc(colName)}" é de <b>${esc(all[0][0])}</b> (${nf(all[0][1])}); a menor, de <b>${esc(all[all.length - 1][0])}</b> (${nf(all[all.length - 1][1])}).`);
  if (m >= 0) {
    const vals = DS.b.map(r => num(r[m])).filter(v => !isNaN(v));
    if (vals.length > 3) {
      const mean = vals.reduce((s, v) => s + v, 0) / vals.length, sd = Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length), out = sd ? vals.filter(v => Math.abs(v - mean) > 3 * sd).length : 0;
      I.push(`Em "${esc(DS.h[m])}": mínimo ${nf(Math.min(...vals))}, média ${nf(mean)}, máximo ${nf(Math.max(...vals))}. ${out ? `<b>${out} possível(is) outlier(s)</b> acima de 3 desvios-padrão.` : "Nenhum outlier extremo detectado."}`);
    }
  }
  const worst = DS.emptyBy.map((n, i) => [DS.h[i], n / DS.b.length]).sort((x, y) => y[1] - x[1])[0];
  I.push(worst && worst[1] > 0 ? `A coluna com mais lacunas é "${esc(worst[0])}" (${(worst[1] * 100).toFixed(1)}% vazia). Vale tratar antes de analisar.` : "Qualidade boa: nenhuma coluna com células vazias.");
  $("#ins").innerHTML = I.map(x => `<li>${x}</li>`).join("");
}
["cCat", "cMet", "cAgg"].forEach(i => $("#" + i).onchange = labChart);
const dz = $("#drop"), readFile = f => { if (f) { const r = new FileReader(); r.onload = () => labLoad(String(r.result)); r.readAsText(f) } };
$("#file").onchange = e => readFile(e.target.files[0]);
dz.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#file").click() } };
["dragover", "dragenter"].forEach(v => dz.addEventListener(v, e => { e.preventDefault(); dz.classList.add("ov") }));
["dragleave", "drop"].forEach(v => dz.addEventListener(v, e => { e.preventDefault(); dz.classList.remove("ov") }));
dz.addEventListener("drop", e => readFile(e.dataTransfer.files[0]));
$("#demo").onclick = () => { labLoad("fornecedor;uf;produto;valor_nf;icms\n" + demoRows().map(r => `${r.f};${r.u};${r.p};${String(r.v).replace(".", ",")};${r.i.toFixed(2).replace(".", ",")}`).join("\n")) };

/* ---------- contato ---------- */
$("#frm").onsubmit = e => {
  e.preventDefault();
  if (!D.me.email) { toast("Defina o e-mail em data.js (me.email) para ativar o envio."); return }
  location.href = `mailto:${D.me.email}?subject=${encodeURIComponent("Contato via portfólio: " + $("#fe").value)}&body=${encodeURIComponent($("#fm").value + "\n\n" + $("#fn").value)}`;
};
const printPage = () => print();
$("#pdf").onclick = printPage;

/* ---------- paleta de comandos (Ctrl/Cmd + K) ---------- */
const pal = $("#pal"), pIn = $("#pIn"), pList = $("#pList"); let items = [], sel = 0;
const editOn = () => authed();
function actions() {
  const A = [];
  NAV.forEach(([i, n]) => A.push({ t: "Ir para " + n, s: "seção", run: () => scrollToId(i) }));
  D.projects.forEach(p => A.push({ t: p.title, s: "projeto · " + p.area, k: p.tools.join(" ") + " " + p.problem, run: () => openProject(p.id) }));
  areas().forEach(a => A.push({ t: "Filtrar projetos: " + a, s: "filtro", run: () => { F.area = a; F.tool = null; render(); scrollToId("projetos") } }));
  allTools().forEach(a => A.push({ t: "Filtrar por " + a, s: "tecnologia", run: () => { F.tool = a; F.area = null; render(); scrollToId("projetos") } }));
  A.push({ t: "Iniciar tour para recrutadores", s: "ação", run: () => tour(0) }, { t: "Alternar tema claro/escuro", s: "ação", run: toggleTheme }, { t: "Salvar como PDF", s: "ação", run: printPage }, { t: "Limpar filtros", s: "ação", run: () => { F.area = F.tool = null; render() } });
  if (editOn()) A.push({ t: "Abrir modo editor", s: "ação", run: openEditor });
  return A;
}
function drawPal() {
  const q = norm(pIn.value).split(/\s+/).filter(Boolean);
  items = actions().filter(a => { const h = norm(a.t + " " + a.s + " " + (a.k || "")); return q.every(w => h.includes(w)) }).slice(0, 12); sel = 0;
  pList.innerHTML = items.map((a, i) => `<li role="option" data-i="${i}" class="${i === 0 ? "sel" : ""}"><span>${esc(a.t)}</span><small>${esc(a.s)}</small></li>`).join("") || '<li class="mut">Nada encontrado</li>';
}
function openPal() { pIn.value = ""; drawPal(); if (!pal.open) pal.showModal(); pIn.focus() }
function runPal(i) { const a = items[i]; if (!a) return; pal.close(); setTimeout(a.run, 60) }
pIn.addEventListener("input", drawPal);
pIn.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % Math.max(1, items.length); $$("#pList li").forEach((li, i) => li.classList.toggle("sel", i === sel)); const li = $$("#pList li")[sel]; li && li.scrollIntoView({ block: "nearest" }) }
  else if (e.key === "Enter") runPal(sel);
});
pList.addEventListener("click", e => { const li = e.target.closest("li[data-i]"); if (li) runPal(+li.dataset.i) });
$("#kBtn").onclick = openPal;
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : openPal() }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "e") { e.preventDefault(); openEditor() }
});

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
  perfil: () => fld("me.name", "Nome") + fld("me.role", "Cargo / subtítulo") + fld("me.city", "Cidade") + fld("me.since", "Ano de início na área", { type: "number" }) + fld("me.status", "Status (aparece no topo)") + fld("me.tagline", "Frase principal (use *asteriscos* para destacar)") + fld("me.bio", "Sobre você", { ta: 1, rows: 4 }) + fld("me.photo", "Foto (arquivo ou URL)", { ph: "foto.jpg" }) + fld("me.email", "E-mail") + fld("me.github", "GitHub (URL)") + fld("me.linkedin", "LinkedIn (URL)") + fld("me.whatsapp", "WhatsApp (só números, com 55)") + fld("typed", "Frases do terminal (uma por linha)", { k: "lines", rows: 4 }),
  projetos: () => D.projects.map((p, i) => `<details class="it-ed"><summary>${esc(p.title || "Sem título")}</summary>${fld(`projects.${i}.title`, "Título")}${fld(`projects.${i}.area`, "Área")}${fld(`projects.${i}.tools`, "Tecnologias (separe por vírgula)", { k: "list" })}${fld(`projects.${i}.problem`, "Problema", { ta: 1 })}${fld(`projects.${i}.method`, "Método", { ta: 1 })}${fld(`projects.${i}.result`, "Resultado", { ta: 1 })}<div class="two">${fld(`projects.${i}.metric.v`, "Número de destaque", { ph: "−12 h" })}${fld(`projects.${i}.metric.l`, "Legenda", { ph: "por mês" })}</div>${fld(`projects.${i}.link`, "Link do código")}${fld(`projects.${i}.demo`, "Link do projeto no ar")}${fld(`projects.${i}.featured`, "Marcar como destaque", { k: "bool" })}<button class="btn ghost sm" data-act="del-project" data-i="${i}">Remover projeto</button></details>`).join("") + `<button class="btn sm" data-act="add-project">+ Novo projeto</button>`,
  skills: () => `<h4>Ferramentas</h4>${skillRows("tools")}<h4>Domínio fiscal</h4>${skillRows("fiscal")}<h4>Radar</h4>${skillRows("radar")}`,
  diario: () => `<div class="addbox"><b>Novo registro</b><div class="two"><label class="fl"><span>Data</span><input type="date" id="dDate" value="${dkey(new Date())}"></label><label class="fl"><span>Tags</span><input id="dTags" placeholder="SQL, Python"></label></div><textarea id="dText" rows="2" placeholder="O que você estudou ou entregou hoje?"></textarea><button class="btn sm" data-act="add-diary">Adicionar ao diário</button></div>` + D.diary.map((e, i) => `<details class="it-ed"><summary>${esc(e.date)} · ${esc((e.text || "").slice(0, 40))}</summary>${fld(`diary.${i}.date`, "Data", { type: "date" })}${fld(`diary.${i}.text`, "Texto", { ta: 1 })}${fld(`diary.${i}.tags`, "Tags", { k: "list" })}${fld(`diary.${i}.exemplo`, "É um exemplo (mostra selo 'exemplo')", { k: "bool" })}<button class="btn ghost sm" data-act="del-diary" data-i="${i}">Remover</button></details>`).join(""),
  dif: () => `<h4>Vaga que você busca</h4>${fld("me.target.role", "Cargo")}${fld("me.target.stack", "Stack principal (vírgula)", { k: "list" })}${fld("me.target.where", "Local e modelo")}${fld("me.cv", "Arquivo/URL do currículo PDF", { ph: "curriculo.pdf" })}<h4>Por que contratar</h4>${D.value.map((v, i) => `<details class="it-ed"><summary>${esc(v.t)}</summary>${fld(`value.${i}.t`, "Título")}${fld(`value.${i}.x`, "Texto", { ta: 1 })}<button class="btn ghost sm" data-act="del-val" data-i="${i}">Remover</button></details>`).join("")}<button class="btn sm" data-act="add-val">+ Novo cartão</button>${fld("process", "Etapas do seu método (uma por linha)", { k: "lines", rows: 5 })}<h4>Case de análise</h4>${fld("case.title", "Título")}${fld("case.question", "Pergunta de negócio", { ta: 1 })}${fld("case.note", "Observação", { ta: 1 })}`,
  trilha: () => D.timeline.map((t, i) => `<details class="it-ed"><summary>${esc(t.when)} · ${esc(t.title)}</summary>${fld(`timeline.${i}.when`, "Quando")}${fld(`timeline.${i}.title`, "Título")}${fld(`timeline.${i}.text`, "Texto", { ta: 1 })}<button class="btn ghost sm" data-act="del-tl" data-i="${i}">Remover</button></details>`).join("") + `<button class="btn sm" data-act="add-tl">+ Nova etapa</button>`,
  json: () => `<p class="mut sm">Edição avançada de tudo (inclui o tour). Cuidado com a sintaxe.</p><textarea id="jsonBox" spellcheck="false">${esc(JSON.stringify(D, null, 2))}</textarea><button class="btn sm" data-act="apply-json">Aplicar JSON</button>`
};
function edRender() {
  D.me.target = D.me.target || { stack: [] }; D.case = D.case || {}; D.value = D.value || []; D.process = D.process || [];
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
$("#edBtn").onclick = openEditor; $("#edX").onclick = () => ed.hidden = true;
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

/* barra de progresso de leitura */
const prog = $("#prog");
addEventListener("scroll", () => { const h = document.documentElement; prog.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + "%" }, { passive: true });

/* ---------- inicialização ---------- */
function renderAll() { renderStatic(); render() }
renderAll(); initSql();
const hh = location.hash.slice(1); if (NAV.some(n => n[0] === hh)) setTimeout(() => scrollToId(hh), 100);
})();
