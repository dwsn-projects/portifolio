# Portfólio · Dêivisson Nunes
Site estático + funções de API (`/api`). Todo o conteúdo fica em `data.js`.

## Editar (só você)
Acesse **seu-site.vercel.app/admin**, entre com a senha e edite por formulários, com pré-visualização ao vivo (computador e celular). Foto, **print de cada projeto (mais telas extras)**, cursos, trajetória, habilidades, tudo. A pré-visualização tem um seletor para ver Início, Sobre e cada página de projeto.

**Privacidade:** o site público não contém o editor. O código do editor só é enviado pelo servidor depois que a senha é validada, e só quem tem a senha consegue publicar. A página `/admin` não aparece em buscadores. Use uma senha longa (12+ caracteres): há limite de tentativas por IP, mas a senha forte é a proteção principal.

### Configuração única na Vercel (Project → Settings → Environment Variables)
| Variável | Valor |
|---|---|
| `ADMIN_PASSWORD` | a senha que você escolher (longa) |
| `GITHUB_TOKEN` | token fine-grained do GitHub com **Contents: Read and write**, só neste repositório |
| `GITHUB_REPO` | `seu-usuario/nome-do-repositorio` |
| `GITHUB_BRANCH` | (opcional) branch publicada; padrão = a principal |
| `GITHUB_PATH` | (opcional) caminho do arquivo; padrão `data.js` |
Depois faça **Redeploy**. Sem `GITHUB_TOKEN`/`GITHUB_REPO` o editor funciona, mas o botão Publicar não: use **Baixar data.js** e envie o arquivo ao GitHub (Add file → Upload files). A Vercel publica sozinha.

## Editar à mão
Altere `data.js` e faça deploy. Preencha `metric`, `link` e `demo` dos projetos e troque os registros `exemplo: true` do diário.

## Páginas
- `/` página principal, rolando: quem sou (foto, o que busco, onde atuo, disponibilidade, contato), sobre mim, experiência em linha do tempo, projetos, habilidades, cursos e contato
- `/projetos/nome-do-projeto` uma página para cada projeto (o endereço vem do título)

**Currículo:** coloque `curriculo.pdf` na raiz do repositório e preencha "Currículo" na aba *Vaga e currículo*. Sem arquivo, aparece o botão "Salvar currículo em PDF".
