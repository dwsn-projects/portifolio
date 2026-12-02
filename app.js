(() => {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plain = s => String(s ?? "").replace(/\*/g, "");
const clone = o => JSON.parse(JSON.stringify(o));
let D = clone(window.PORTFOLIO);

const fmtDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "") };
const years = () => Math.max(0, new Date().getFullYear() - (+D.me.since || new Date().getFullYear()));

/* ---------- exemplo de análise (dados fictícios) ---------- */
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
function demoRows() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = ["Petrobras", "Shell", "Ipiranga", "Raízen", "Vibra"], u = ["BA", "SE", "PE", "AL"], p = ["Diesel S10", "Gasolina", "Lubrificante", "Aditivo"], R = [];
  for (let i = 0; i < 120; i++) { const v = +(rnd() * 9000 + 500).toFixed(2); R.push({ f: f[i * 7 % 5], u: u[i * 3 % 4], p: p[i * 5 % 4], v, i: +(v * .18).toFixed(2) }) }
  return R;
}
const QUERIES = [
  { t: "Quais fornecedores concentram mais ICMS?", sql: "SELECT fornecedor,\n       COUNT(*)  AS notas,\n       SUM(icms) AS icms_total\nFROM notas\nGROUP BY fornecedor\nORDER BY icms_total DESC;",
    run: R => { const o = {}; R.forEach(r => { const x = o[r.f] = o[r.f] || [r.f, 0, 0]; x[1]++; x[2] += r.i }); return { cols: ["fornecedor", "notas", "icms_total"], rows: Object.values(o).sort((a, b) => b[2] - a[2]) } } }
];
const fmtN = v => typeof v === "number" ? v.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) : esc(v);

/* ---------- página ---------- */
function render() {
  const me = D.me, tg = me.target || {};
  document.title = `${me.name} · ${(tg.role || "Analista de Dados").trim()}`;
  $("#brandName").textContent = me.name;
  const links = [["WhatsApp", me.whatsapp && "https://wa.me/" + String(me.whatsapp).replace(/\D/g, "")], ["E-mail", me.email && "mailto:" + me.email], ["LinkedIn", me.linkedin], ["GitHub", me.github], ["Currículo", me.cv]].filter(x => x[1]);
  const btns = links.map(([n, u], i) => `<a class="btn ${i ? "alt" : ""}" href="${esc(u)}" ${/^https?:/.test(u) || /\.pdf$/i.test(u) ? 'target="_blank" rel="noopener"' : ""}>${n}</a>`).join("");

  /* início: compacto */
  const initials = me.name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const quick = [...(tg.stack || []), me.city, me.status].filter(Boolean);
  $("#topo").innerHTML = `${me.photo ? `<img class="photo" src="${esc(me.photo)}" alt="Foto de ${esc(me.name)}">` : `<div class="photo" aria-hidden="true">${esc(initials)}</div>`}
    <div><h1>${esc(me.name)}</h1><p class="role">${esc(me.role)}</p>
    <p class="lead">${esc(plain(me.tagline))}</p>
    ${quick.length ? `<div class="chips quick">${quick.map(t => `<i>${esc(t)}</i>`).join("")}</div>` : ""}
    ${btns ? `<div class="btns">${btns}</div>` : ""}</div>`;

  /* projetos: cartões visuais logo no início */
  const ini = t => t.split(/[\s:]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  $("#projetos").innerHTML = `<h2>Projetos</h2><div class="pgrid">` + D.projects.map(p => `<button class="pc2" data-p="${p.id}">
      ${p.image ? `<img src="${esc(p.image)}" alt="Tela do projeto ${esc(p.title)}" loading="lazy">` : `<div class="ph" aria-hidden="true">${esc(ini(p.title))}</div>`}
      <span class="pb"><b>${esc(p.title)}</b><span class="mut">${esc(p.result)}</span><span class="chips">${(p.tools || []).slice(0, 4).map(t => `<i>${esc(t)}</i>`).join("")}</span></span></button>`).join("") + `</div>`;

  /* habilidades em chips */
  const all = [...(D.skills.tools || []), ...(D.skills.fiscal || [])], seen = new Set(), g = { "Avançado": [], "Intermediário": [], "Básico": [] };
  all.forEach(([n, v]) => { if (seen.has(n)) return; seen.add(n); (v >= 85 ? g["Avançado"] : v >= 70 ? g["Intermediário"] : g["Básico"]).push(n) });
  $("#habilidades").innerHTML = `<h2>Habilidades</h2><dl class="skl">${Object.entries(g).filter(([, l]) => l.length).map(([k, l]) => `<div><dt>${k}</dt><dd class="chips">${l.map(n => `<i>${esc(n)}</i>`).join("")}</dd></div>`).join("")}</dl>`;

  /* experiência e formação: só uma linha cada */
  const tl = D.timeline || [];
  $("#trajetoria").innerHTML = tl.length ? `<h2>Experiência e formação</h2><ul class="tl">${tl.map(t => `<li><time>${esc(t.when)}</time><div><b>${esc(t.title)}</b>${t.text ? ` <span class="mut">· ${esc(t.text)}</span>` : ""}</div></li>`).join("")}</ul>` : "";

  /* análise: recolhida por padrão */
  const c = D.case, an = $("#analise");
  if (c && c.title) {
    const R = demoRows(), totI = R.reduce((s, r) => s + r.i, 0), o = {}, u = {}; R.forEach(r => { o[r.f] = (o[r.f] || 0) + r.i; u[r.u] = (u[r.u] || 0) + r.i });
    const bf = Object.entries(o).sort((a, b) => b[1] - a[1]), bu = Object.entries(u).sort((a, b) => b[1] - a[1]), top2 = (bf[0][1] + bf[1][1]) / totI * 100, q = QUERIES[0], out = q.run(R);
    an.hidden = false;
    an.innerHTML = `<h2>Exemplo de análise</h2>
      <p><b>${esc(plain(c.title))}</b> <span class="mut">${bf[0][0]} e ${bf[1][0]} concentram ${top2.toFixed(0)}% do ICMS; ${bu[0][0]} é o maior estado.</span></p>
      <details class="more"><summary>Ver a consulta SQL e o resultado</summary>
        <pre class="code">${esc(q.sql)}</pre>
        <div class="tbl"><table><tr>${out.cols.map((col, j) => `<th class="${typeof out.rows[0][j] === "number" ? "r" : ""}">${col}</th>`).join("")}</tr>${out.rows.map(r => `<tr>${r.map(v => `<td class="${typeof v === "number" ? "r" : ""}">${fmtN(v)}</td>`).join("")}</tr>`).join("")}</table></div>
        ${c.note ? `<p class="mut sm">${esc(c.note)}</p>` : ""}</details>`;
  } else an.hidden = true;

  /* estudos: só registros reais, os 3 mais recentes */
  const real = [...(D.diary || [])].filter(e => !e.exemplo).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3), es = $("#estudos");
  if (real.length) { es.hidden = false; es.innerHTML = `<h2>Estudando agora</h2><ul class="tl">${real.map(e => `<li><time>${fmtDate(e.date)}</time><div>${esc(e.text)}</div></li>`).join("")}</ul>` } else es.hidden = true;

  /* contato */
  const ct = $("#contato");
  if (btns) { ct.hidden = false; ct.innerHTML = `<h2>Contato</h2><div class="btns">${btns}</div>` } else ct.hidden = true;

  const nav = [["projetos", "Projetos"], ["habilidades", "Habilidades"], ["analise", "Análise"], ["contato", "Contato"]].filter(([id]) => !$("#" + id).hidden);
  $("#navLinks").innerHTML = nav.map(([id, n]) => `<a href="#${id}">${n}</a>`).join("");
  $("#fYear").textContent = `© ${new Date().getFullYear()} ${me.name} · ${me.city}`;
}

/* detalhe do projeto */
function openProject(id) {
  const p = D.projects.find(x => x.id === id); if (!p) return;
  const lk = [p.demo && ["Ver no ar", p.demo], p.link && ["Ver código", p.link]].filter(Boolean);
  $("#dBody").innerHTML = `${p.image ? `<img class="big" src="${esc(p.image)}" alt="Tela do projeto ${esc(p.title)}">` : ""}
    <h3 style="font-size:22px;margin:0 0 2px">${esc(p.title)}</h3><p class="mut" style="margin:0 0 12px">${esc(p.area)} · ${(p.tools || []).map(esc).join(", ")}</p>
    ${p.metric && p.metric.v ? `<p><b>${esc(p.metric.v)}</b> ${esc(p.metric.l)}</p>` : ""}
    <p><b>Problema:</b> ${esc(p.problem)}</p><p><b>O que fiz:</b> ${esc(p.method)}</p><p><b>Resultado:</b> ${esc(p.result)}</p>
    ${lk.length ? `<p>${lk.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join(" · ")}</p>` : ""}`;
  const d = $("#dlg"); if (!d.open) d.showModal();
}
document.addEventListener("click", e => { const c = e.target.closest("[data-p]"); if (c) openProject(+c.dataset.p) });
$("#dClose").onclick = () => $("#dlg").close();
$("#dlg").addEventListener("click", e => { if (e.target.id === "dlg") e.target.close() });

/* pré-visualização: só aceita dados vindos da mesma origem (página /admin) */
if (window.parent !== window && /[?&]preview=1/.test(location.search)) {
  addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || e.data.type !== "pf:data" || !e.data.data || !Array.isArray(e.data.data.projects)) return;
    D = e.data.data; render();
  });
}
render();
})();
