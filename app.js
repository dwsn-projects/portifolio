(() => {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const PAGE = document.body.dataset.page;
const PREVIEW = window.parent !== window && /[?&]preview=1/.test(location.search);
let D = clone(window.PORTFOLIO);

/* ---------- utilidades ---------- */
// links internos mantêm ?preview=1 quando a página está dentro do editor
const U = p => { if (!PREVIEW) return p; const [a, h] = p.split("#"); return a + (a.includes("?") ? "&" : "?") + "preview=1" + (h ? "#" + h : "") };
const safe = u => /^(https?:|mailto:|\/|#)/i.test(u) ? u : "/" + String(u).replace(/^\.?\//, "");
const ext = u => /^https?:/i.test(u) || /\.pdf$/i.test(u) ? ' target="_blank" rel="noopener"' : "";
const slugify = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const slug = p => slugify(p.slug || p.title) || String(p.id);
const projUrl = p => PREVIEW ? `/projetos/${p.id}` : `/projetos/${slug(p)}`;
const initials = t => String(t).split(/[\s:]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const fmtDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "") };
const paras = t => String(t || "").split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join("");
const btn = (label, url, cls = "alt") => `<a class="btn ${cls}" href="${esc(safe(url))}"${ext(url)}>${esc(label)}</a>`;

function contacts() {
  const m = D.me;
  return [["WhatsApp", m.whatsapp && "https://wa.me/" + String(m.whatsapp).replace(/\D/g, "")], ["E-mail", m.email && "mailto:" + m.email], ["LinkedIn", m.linkedin], ["GitHub", m.github]].filter(x => x[1]);
}
const contactBtns = () => contacts().map(([n, u], i) => btn(n, u, i ? "alt" : "")).join("");
const photoEl = cls => D.me.photo ? `<img class="photo ${cls || ""}" src="${esc(D.me.photo)}" alt="Foto de ${esc(D.me.name)}">` : `<div class="photo ${cls || ""}" aria-hidden="true">${esc(initials(D.me.name).slice(0, 2))}</div>`;

/* ---------- cabeçalho e rodapé (todas as páginas) ---------- */
function shell() {
  const me = D.me, hasC = contacts().length > 0;
  const nav = [["Sobre", "/sobre", PAGE === "sobre"], ["Projetos", "/#projetos"], ["Habilidades", "/#habilidades"], hasC && ["Contato", "/#contato"]].filter(Boolean);
  $("#top").innerHTML = `<a class="name" href="${U("/")}">${esc(me.name)}</a><nav aria-label="Principal">${nav.map(([n, h, cur]) => `<a href="${U(h)}"${cur ? ' aria-current="page"' : ""}>${n}</a>`).join("")}</nav>`;
  $("#foot").textContent = `© ${new Date().getFullYear()} ${me.name} · ${me.city}`;
}

/* ---------- início ---------- */
function home() {
  const me = D.me, tg = me.target || {};
  document.title = `${me.name} · ${(tg.role || "Analista de Dados").trim()}`;
  const quick = [...(tg.stack || []), me.city, me.status].filter(Boolean);
  const cv = (me.cv ? btn("Currículo", me.cv, "") : "") + btn("Sobre mim", U("/sobre"), me.cv ? "alt" : "");

  /* 1. quem sou eu */
  let h = `<section class="intro">${photoEl()}<div><h1>${esc(me.name)}</h1><p class="role">${esc(me.role)}</p><p class="lead">${esc(me.tagline)}</p>
    ${quick.length ? `<div class="chips quick">${quick.map(t => `<i>${esc(t)}</i>`).join("")}</div>` : ""}<div class="btns">${cv}</div></div></section>`;

  /* 2. projetos */
  h += `<section id="projetos"><h2>Projetos</h2><div class="pgrid">` + D.projects.map(p => `<a class="pc2" href="${U(projUrl(p))}">
      ${p.image ? `<img src="${esc(p.image)}" alt="Tela do projeto ${esc(p.title)}" loading="lazy">` : `<div class="ph" aria-hidden="true">${esc(initials(p.title))}</div>`}
      <span class="pb"><b>${esc(p.title)}</b><span class="mut">${esc(p.result)}</span><span class="chips">${(p.tools || []).slice(0, 4).map(t => `<i>${esc(t)}</i>`).join("")}</span><span class="go">Ver projeto →</span></span></a>`).join("") + `</div></section>`;

  /* 3. o resto: habilidades, cursos, contato */
  const all = [...(D.skills.tools || []), ...(D.skills.fiscal || [])], seen = new Set(), g = { "Avançado": [], "Intermediário": [], "Básico": [] };
  all.forEach(([n, v]) => { if (seen.has(n)) return; seen.add(n); (v >= 85 ? g["Avançado"] : v >= 70 ? g["Intermediário"] : g["Básico"]).push(n) });
  h += `<section id="habilidades"><h2>Habilidades</h2><dl class="skl">${Object.entries(g).filter(([, l]) => l.length).map(([k, l]) => `<div><dt>${k}</dt><dd class="chips">${l.map(n => `<i>${esc(n)}</i>`).join("")}</dd></div>`).join("")}</dl></section>`;

  const cs = (D.courses || []).filter(c => c && c.name);
  if (cs.length) h += `<section id="cursos"><h2>Cursos</h2><ul class="rows">${cs.map(c => `<li><time>${esc(c.year)}</time><div><b>${esc(c.name)}</b>${c.org ? ` <span class="mut">· ${esc(c.org)}</span>` : ""}</div></li>`).join("")}</ul></section>`;
  else if (PREVIEW) h += `<section id="cursos"><h2>Cursos</h2><p class="hero empty">Só aparece no site quando você adicionar cursos no editor (aba Cursos).</p></section>`;

  const cb = contactBtns();
  if (cb) h += `<section id="contato"><h2>Contato</h2><div class="btns" style="margin-top:0">${cb}</div></section>`;
  else if (PREVIEW) h += `<section id="contato"><h2>Contato</h2><p class="hero empty">Adicione e-mail, LinkedIn, GitHub ou WhatsApp na aba Perfil para os recrutadores falarem com você.</p></section>`;
  $("#main").innerHTML = h;
}

/* ---------- sobre ---------- */
function about() {
  const me = D.me, tg = me.target || {};
  document.title = `Sobre · ${me.name}`;
  const facts = [["Atuação", me.role], ["Busco", tg.role], ["Ferramentas", (tg.stack || []).join(", ")], ["Local", tg.where || me.city], ["Disponibilidade", me.status]].filter(f => f[1]);
  const b = (me.cv ? btn("Baixar currículo", me.cv, "") : `<button class="btn" id="prt" type="button">Salvar currículo em PDF</button>`) + contacts().map(([n, u]) => btn(n, u)).join("");
  let h = `<section class="about">${photoEl()}<div class="txt"><h1>${esc(me.name)}</h1><p class="role">${esc(me.role)} · ${esc(me.city)}</p>${paras(me.about || me.bio)}<div class="btns">${b}</div></div></section>`;
  h += `<p class="printonly">${esc(contacts().map(([n, u]) => u.replace(/^mailto:/, "").replace(/^https?:\/\/(www\.)?/, "")).join("  ·  "))}</p>`;
  if (facts.length) h += `<section><h2>Em resumo</h2><dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>`;
  const tl = D.timeline || [];
  if (tl.length) h += `<section><h2>Experiência e formação</h2><ol class="vt">${tl.map(t => `<li><time>${esc(t.when)}</time><b>${esc(t.title)}</b>${t.text ? `<p>${esc(t.text)}</p>` : ""}</li>`).join("")}</ol></section>`;
  const real = [...(D.diary || [])].filter(e => !e.exemplo).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  if (real.length) h += `<section class="noprint"><h2>Estudando agora</h2><ul class="rows">${real.map(e => `<li><time>${fmtDate(e.date)}</time><div>${esc(e.text)}</div></li>`).join("")}</ul></section>`;
  h += `<section class="noprint"><div class="btns" style="margin-top:0"><a class="btn" href="${U("/#projetos")}">Ver meus projetos →</a></div></section>`;
  $("#main").innerHTML = h;
}

/* ---------- projeto ---------- */
function project() {
  const me = D.me, q = new URLSearchParams(location.search);
  const key = decodeURIComponent(q.get("p") || location.pathname.split("/").filter(Boolean).pop() || "").replace(/\.html$/, "");
  const list = D.projects, i = list.findIndex(p => slug(p) === key || String(p.id) === key);
  if (i < 0) {
    document.title = `Projeto não encontrado · ${me.name}`;
    $("#main").innerHTML = `<a class="back" href="${U("/#projetos")}">← Todos os projetos</a><h1>Projeto não encontrado</h1><p class="mut">Esse endereço não existe mais. Veja a lista completa de projetos.</p>`;
    return;
  }
  const p = list[i], prev = list[i - 1], next = list[i + 1];
  document.title = `${p.title} · ${me.name}`;
  const md = document.querySelector('meta[name="description"]'); if (md) md.content = `${p.title}: ${p.result}`;
  const lk = [p.demo && ["Ver no ar", p.demo], p.link && ["Ver código", p.link]].filter(Boolean);
  const sec = (t, x) => x ? `<section class="ps"><h2>${t}</h2>${paras(x)}</section>` : "";
  const gal = (p.gallery || []).filter(Boolean);
  let h = `<a class="back" href="${U("/#projetos")}">← Todos os projetos</a>
    <header class="phead"><p class="eyebrow">${esc(p.area)}</p><h1>${esc(p.title)}</h1>
    ${(p.tools || []).length ? `<div class="chips">${p.tools.map(t => `<i>${esc(t)}</i>`).join("")}</div>` : ""}
    ${lk.length ? `<div class="btns">${lk.map(([n, u], k) => btn(n, u, k ? "alt" : "")).join("")}</div>` : ""}</header>`;
  if (p.image) h += `<figure class="hero" style="margin-inline:0"><img src="${esc(p.image)}" alt="Tela do projeto ${esc(p.title)}"></figure>`;
  else if (PREVIEW) h += `<div class="hero empty">Sem imagem ainda. Envie um print da tela no editor (aba Projetos).</div>`;
  if (p.metric && p.metric.v) h += `<div class="metric"><b>${esc(p.metric.v)}</b><span>${esc(p.metric.l)}</span></div>`;
  h += sec("O problema", p.problem) + sec("O que construí", p.method) + sec("Resultado", p.result) + sec("O que aprendi", p.learned);
  if (gal.length) h += `<section class="ps"><h2>Mais telas</h2><div class="gal">${gal.map(s => `<img src="${esc(s)}" alt="Outra tela do projeto ${esc(p.title)}" loading="lazy">`).join("")}</div></section>`;
  h += `<nav class="pnav" aria-label="Outros projetos">${prev ? `<a href="${U(projUrl(prev))}"><span>← Anterior</span><b>${esc(prev.title)}</b></a>` : "<i></i>"}${next ? `<a class="nx" href="${U(projUrl(next))}"><span>Próximo →</span><b>${esc(next.title)}</b></a>` : ""}</nav>`;
  const cb = contactBtns();
  if (cb) h += `<section class="cta" style="margin-top:40px"><h2>Vamos conversar?</h2><p class="mut">Estou em busca de vagas como ${esc((me.target && me.target.role) || "Analista de Dados")}.</p><div class="btns">${cb}</div></section>`;
  $("#main").innerHTML = h;
}

function render() { shell(); ({ home, sobre: about, projeto: project })[PAGE](); }

document.addEventListener("click", e => { if (e.target.id === "prt") window.print() });

/* pré-visualização: só aceita dados vindos da mesma origem (página /admin) */
if (PREVIEW) {
  addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || e.data.type !== "pf:data" || !e.data.data || !Array.isArray(e.data.data.projects)) return;
    D = e.data.data; render();
  });
}
render();
})();
