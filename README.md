# Portfólio · Dêivisson Nunes
Site estático + 2 funções de API (`/api`). Todo o conteúdo fica em `data.js`.

## Editar pelo site (protegido por senha)
1. No site publicado, pressione **Ctrl+Shift+E** (ou clique 5x no © do rodapé).
2. Entre com a senha, edite por formulários (perfil, projetos, habilidades, diário, trajetória) e clique **Publicar no site**.
O site atualiza em ~1 minuto. A senha é verificada no servidor; sem ela ninguém publica nada.

### Configuração única na Vercel (Project → Settings → Environment Variables)
| Variável | Valor |
|---|---|
| `ADMIN_PASSWORD` | a senha que você escolher (longa) |
| `GITHUB_TOKEN` | token fine-grained do GitHub com permissão **Contents: Read and write** só neste repositório |
| `GITHUB_REPO` | `seu-usuario/nome-do-repositorio` |
| `GITHUB_BRANCH` | (opcional) branch publicada; padrão = branch principal |
| `GITHUB_PATH` | (opcional) caminho do arquivo; padrão `data.js` |
Depois faça um novo deploy (Deployments → Redeploy). O repositório precisa estar conectado à Vercel (cada commit gera deploy).

Sem essas variáveis o editor ainda serve para visualizar, e "Baixar data.js" gera o arquivo para você substituir manualmente.

## Editar à mão
Altere `data.js` e faça deploy. Preencha `metric`, `link` e `demo` dos projetos e troque os registros `exemplo: true` do diário.

## Atalho do editor
Ctrl/Cmd+Shift+E (ou 5 cliques no © do rodapé).
