/* =====================================================================
   DATA.JS  ·  TODO O CONTEÚDO DO SITE MORA AQUI
   Edite os textos, salve e faça o deploy de novo. Nada mais precisa mudar.
   Dica: no site publicado, Ctrl+Shift+E abre o editor protegido por senha.
   Em textos, *palavra entre asteriscos* vira destaque colorido.
   ===================================================================== */
window.PORTFOLIO = {

  me: {
    name: "Dêivisson Nunes",
    role: "Analista de Dados · Fiscal & SAP",
    city: "Salvador, Bahia",
    since: 2022,                       // ano em que começou na área fiscal (calcula "anos de experiência")
    status: "Em transição para Análise de Dados · aberto a vagas CLT",
    tagline: "Analista de dados que *conhece a origem do número*.",
    bio: "Há mais de 4 anos trabalho com SPED, NF-e e SAP ECC em Salvador. Hoje transformo esse conhecimento em análise de dados: SQL, Power BI, Excel e Python para limpar, cruzar e explicar informação. Procuro minha posição como Analista de Dados.",
    target: {
      role: "Analista de Dados",
      stack: ["SQL", "Power BI", "Excel", "Python"],
      where: "Salvador, BA · presencial, híbrido ou remoto"
    },
    cv: "",                            // opcional: "curriculo.pdf" (coloque o arquivo na pasta). Vazio = gera PDF desta página
    photo: "",                         // opcional: "foto.jpg" ou URL
    email: "",                         // ex.: "voce@email.com"
    github: "",                        // ex.: "https://github.com/seu-usuario"
    linkedin: "",                      // ex.: "https://www.linkedin.com/in/seu-perfil"
    whatsapp: ""                       // só números com DDI, ex.: "5571999999999"
  },

  /* Frases que "digitam" no terminal do início */
  typed: [
    "SELECT fornecedor, SUM(icms) FROM notas GROUP BY 1 ORDER BY 2 DESC;",
    "python sped_parser.py --livro entradas --difal on",
    "conciliar(xml_nfe, extrato_ofx)  # divergências em uma tela",
    "git commit -m \"aprendi algo novo hoje\""
  ],

  /* Por que contratar: 3 cartões + etapas do seu método */
  value: [
    { t: "Conheço a origem do dado", x: "Anos com SPED, NF-e e SAP: sei de onde o número vem, por que ele quebra e como validar antes de analisar." },
    { t: "Automatizo o repetitivo", x: "Python para extrair, cruzar e conferir, no lugar de planilha manual. Menos retrabalho, mais tempo para analisar." },
    { t: "Explico para decidir", x: "Insights objetivos e visuais, pensados para quem precisa agir, não só para quem entende de dados." }
  ],
  process: ["Entender a pergunta de negócio", "Extrair e validar os dados", "Limpar e modelar", "Analisar e visualizar", "Recomendar a ação"],

  /* Case de análise (calculado ao vivo no navegador com dados fictícios de demonstração) */
  case: {
    title: "Onde está o ICMS das minhas notas?",
    question: "Quais fornecedores e estados concentram o ICMS das notas de entrada, e por onde a conferência fiscal deveria começar?",
    note: "Dados fictícios gerados para demonstração. A mesma análise roda com um CSV real no Laboratório, logo abaixo."
  },

  /* Projetos. Para adicionar: copie um bloco, mude o id e preencha.
     metric (opcional): número de destaque. Ex.: { v: "−12 h", l: "por mês" }
     link / demo (opcionais): URL do repositório e do projeto no ar. */
  projects: [
    {
      id: 1, area: "Dados fiscais", featured: true,
      title: "Gerador de livros fiscais (SPED)",
      tools: ["Python", "SPED EFD", "SAP ECC"],
      problem: "Montar o Livro Registro de Entradas manualmente a partir do SPED é lento e sujeito a erro.",
      method: "Parser do arquivo SPED EFD em Python, com regras de DIFAL, gerando os livros fiscais automaticamente.",
      result: "Conferência fiscal padronizada e repetível, com menos retrabalho manual.",
      metric: { v: "", l: "" }, link: "", demo: ""
    },
    {
      id: 2, area: "Dados fiscais", featured: true,
      title: "Conciliador XML x OFX",
      tools: ["Python", "XML NF-e", "OFX"],
      problem: "Cruzar notas recebidas na SEFAZ com o extrato bancário consome tempo e esconde divergências.",
      method: "Leitura dos XMLs de NF-e e do extrato OFX, com cruzamento automático por valor e data, nos moldes de um conciliador de ERP.",
      result: "Divergências visíveis em uma única tela, em vez de caçadas linha a linha.",
      metric: { v: "", l: "" }, link: "", demo: ""
    },
    {
      id: 3, area: "Automação",
      title: "Daily Romaneio",
      tools: ["Python", "API Google Maps", "GKO Frete"],
      problem: "A logística precisava consolidar romaneios e rotas todos os dias de forma manual.",
      method: "Script que integra o GKO Frete e o Google Maps para montar o romaneio diário.",
      result: "Rotina diária automatizada.",
      metric: { v: "", l: "" }, link: "", demo: ""
    },
    {
      id: 4, area: "Análise de dados",
      title: "AutoRadar Bahia",
      tools: ["JavaScript", "API Mercado Livre", "HTML"],
      problem: "Acompanhar anúncios de carros usados na Bahia exige buscas repetidas.",
      method: "App de arquivo único que consulta a API do Mercado Livre e monitora os anúncios do estado.",
      result: "Monitoramento de mercado em um painel simples.",
      metric: { v: "", l: "" }, link: "", demo: ""
    },
    {
      id: 5, area: "Sistemas",
      title: "StockMaster: estoque e PDV",
      tools: ["Python", "Flask", "SQL"],
      problem: "Controlar estoque, caixa e comandas de mesas em um só sistema.",
      method: "Sistema em Flask com estoque, PDV e comandas (mesas 1 a 200).",
      result: "Operação de salão e estoque integrados.",
      metric: { v: "", l: "" }, link: "", demo: ""
    }
  ],

  /* Habilidades (autoavaliação de 0 a 100) */
  skills: {
    tools: [["Excel", 90], ["Python", 88], ["SAP ECC", 85], ["SQL", 72], ["Power BI", 70], ["Flask", 68], ["API Google Maps", 65], ["JavaScript", 60]],
    fiscal: [["SPED EFD", 90], ["NF-e / XML", 88], ["DIFAL", 85], ["OFX", 70]],
    radar: [["Dados fiscais", 92], ["Excel", 90], ["SAP", 85], ["Python", 85], ["Automação", 82], ["SQL", 72], ["BI", 70]]
  },

  /* Diário de evolução. Troque os exemplos pelos seus (apague "exemplo: true"). Data: AAAA-MM-DD */
  diary: [
    { date: "2026-11-27", text: "Reestruturei meu portfólio: agora todo o conteúdo vem de um único arquivo editável.", tags: ["JavaScript", "Portfólio"], exemplo: true },
    { date: "2026-11-26", text: "Estudei agrupamentos e JOINs em SQL aplicados a notas fiscais.", tags: ["SQL"], exemplo: true },
    { date: "2026-11-25", text: "Melhorei o parser de SPED para tratar registros de DIFAL.", tags: ["Python", "SPED EFD"], exemplo: true }
  ],

  timeline: [
    { when: "2022", title: "Ciências Contábeis", text: "Formado pela UNIFACS." },
    { when: "2022 a hoje", title: "Analista Fiscal e Key-User SAP MM", text: "Web Nordeste (Petróleo e Gás), Salvador. Obrigações fiscais, SAP ECC e SPED no dia a dia." },
    { when: "Hoje", title: "Rumo a Analista de Dados", text: "Construindo ferramentas em Python, estudando SQL e Power BI e aprendendo em público todos os dias." }
  ],

  /* Tour guiado para recrutadores: [id da seção, texto] */
  tour: [
    ["inicio", "Olá! Sou o Dêivisson, e busco minha vaga como Analista de Dados."],
    ["valor", "Meu diferencial: eu conheço o dado de origem e sei explicá-lo."],
    ["case", "Um exemplo de análise completa: pergunta, dados, insight e recomendação."],
    ["projetos", "Projetos reais. Clique nos gráficos para filtrar e abra um card para ver o detalhe."],
    ["evolucao", "Minha evolução diária, registrada em público."],
    ["lab", "Teste o laboratório: suba um CSV e veja insights em segundos."],
    ["contato", "Gostou? Fale comigo ou baixe meu currículo."]
  ]
};
