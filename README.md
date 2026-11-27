# Portfólio · Dêivisson Nunes

Site estático (sem build). Todo o conteúdo está em `data.js`.

## Editar
- Abra `data.js` e altere textos, projetos, skills, diário e links (e-mail, GitHub, LinkedIn, WhatsApp).
- Ou abra `seu-site/#edit` para o **Modo editor** (botão ✎): edita ao vivo, adiciona registros ao diário e baixa um `data.js` novo para substituir o arquivo.
- Troque os registros marcados `exemplo: true` do diário pelos seus.
- Em cada projeto, preencha `metric` (ex.: `{ v: "−12 h", l: "por mês" }`), `link` e `demo` quando tiver.

## Publicar na Vercel
1. Pelo site: vercel.com/new → arraste esta pasta (ou envie ao GitHub e importe o repositório). Framework: "Other", sem build.
2. Ou pelo terminal: `npx vercel --prod` dentro da pasta.
Cada novo deploy (ou push no GitHub) atualiza o site.

## Atalhos
Ctrl/Cmd + K: busca e comandos · Ctrl/Cmd + Shift + E: modo editor.
