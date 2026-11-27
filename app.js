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
const COL = ["#01b8aa", "#f2c811", "#fd625e", "#8b7bff", "#8ad4eb", "#ff9f5a"];
const NAV = [["inicio", "Início"], ["projetos", "Projetos"], ["habilidades", "Stack"], ["evolucao", "Evolução"], ["lab", "Laboratório"], ["trajetoria", "Trajetória"], ["contato", "Contato"]];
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
  $("#inicio").innerHTML = `
    <div>
      <span class="eyebrow"><span class="dot"></span>${esc(me.status)}</span>
      <h1>${fmtB(me.tagline)}</h1>
      <p class="lead">${esc(me.bio)}</p>
      <div class="term" aria-hidden="true"><div class="term-h"><i></i><i></i><i></i></div><div class="term-b" id="typed"></div></div>
      <div class="cta">
        <button class="btn" id="tourBtn">Sou recrutador: tour de 1 minuto →</button>
        <button class="btn ghost" data-go="projetos">Ver projetos</button>
        <button class="btn ghost" data-go="lab">Testar o laboratório</button>
      </div>
      <div class="marquee" aria-hidden="true"><div>${mq}</div></div>
    </div>
    <div class="pcard"><div class="pc-in spot" id="pcIn">
      <div class="avatar">${me.photo ? `<img src="${esc(me.photo)}" alt="Foto de ${esc(me.name)}">` : esc(initials)}</div>
      <h2>${esc(me.name)}</h2><div class="role">${esc(me.role)}</div>
      <div class="role" style="margin-top:6px">📍 ${esc(me.city)}</div>
      <div class="pc-meta"><div><b>${years()}+</b><span>anos em fiscal</span></div><div><b>${streak()}</b><span>dias seguidos de registro</span></div></div>
      <div class="spark" title="Atividade dos últimos 14 dias">${bars}</div>
    </div></div>`;
  startTyping();
  $("#tourBtn").onclick = () => tour(0);
  tiltCard();

  $("#cSub").textContent = me.status + ". Respondo rápido.";
  $("#cLoc").textContent = me.city + ", Brasil.";
  $("#fYear").textContent = `© ${new Date().getFullYear()} ${me.name}`;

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
$("#clr").onclick = () => { F.area = F.tool = null; render() };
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
setTheme(store.get("pf:theme") || "dark");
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
$("#demo").onclick = () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = ["Petrobras", "Shell", "Ipiranga", "Raízen", "Vibra"], u = ["BA", "SE", "PE", "AL"], p = ["Diesel S10", "Gasolina", "Lubrificante", "Aditivo"];
  let s = "fornecedor;uf;produto;valor_nf;icms\n";
  for (let i = 0; i < 120; i++) { const v = +(rnd() * 9000 + 500).toFixed(2); s += `${f[i * 7 % 5]};${u[i * 3 % 4]};${p[i * 5 % 4]};${String(v).replace(".", ",")};${(v * .18).toFixed(2).replace(".", ",")}\n` }
  labLoad(s);
};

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
  trilha: () => D.timeline.map((t, i) => `<details class="it-ed"><summary>${esc(t.when)} · ${esc(t.title)}</summary>${fld(`timeline.${i}.when`, "Quando")}${fld(`timeline.${i}.title`, "Título")}${fld(`timeline.${i}.text`, "Texto", { ta: 1 })}<button class="btn ghost sm" data-act="del-tl" data-i="${i}">Remover</button></details>`).join("") + `<button class="btn sm" data-act="add-tl">+ Nova etapa</button>`,
  json: () => `<p class="mut sm">Edição avançada de tudo (inclui o tour). Cuidado com a sintaxe.</p><textarea id="jsonBox" spellcheck="false">${esc(JSON.stringify(D, null, 2))}</textarea><button class="btn sm" data-act="apply-json">Aplicar JSON</button>`
};
function edRender() {
  D.projects.forEach(p => { p.metric = p.metric || { v: "", l: "" }; p.tools = p.tools || [] });
  const tabs = [["perfil", "Perfil"], ["projetos", "Projetos"], ["skills", "Habilidades"], ["diario", "Diário"], ["trilha", "Trajetória"], ["json", "Avançado"]];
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

/* ---------- inicialização ---------- */
function renderAll() { renderStatic(); render() }
renderAll();
const hh = location.hash.slice(1); if (NAV.some(n => n[0] === hh)) setTimeout(() => scrollToId(hh), 100);
})();
