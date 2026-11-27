/* =====================================================================
   DATA.JS  ·  TODO O CONTEÚDO DO SITE MORA AQUI
   Edite os textos, salve e faça o deploy de novo. Nada mais precisa mudar.

   Dica: dentro do site, abra  seu-site.vercel.app/#edit  para ativar o
   "Modo editor" (botão ✎). Ele edita estes mesmos dados, mostra o resultado
   na hora e baixa um data.js novo para você substituir este arquivo.

   Em textos, *palavra entre asteriscos* vira destaque colorido.
   ===================================================================== */
window.PORTFOLIO = {

  me: {
    name: "Dêivisson Nunes",
    role: "Analista Fiscal · Key-User SAP MM · Dados & Automação",
    city: "Salvador, Bahia",
    since: 2022,                       // ano em que começou na área fiscal (calcula "anos de experiência")
    status: "Aberto a oportunidades CLT em dados, BI e automação",
    tagline: "Transformo *rotina fiscal* em *dados e automação*.",
    bio: "Analista Fiscal e Key-User SAP MM em Salvador. Mais de 4 anos em obrigações fiscais brasileiras, SAP ECC, Python e análise de dados. Estou migrando para tecnologia levando o que poucos devs têm: o domínio real de um processo fiscal complexo.",
    photo: "",                         // opcional: "foto.jpg" (coloque o arquivo na pasta) ou uma URL
    email: "",                         // ex.: "voce@email.com"
    github: "",                        // ex.: "https://github.com/seu-usuario"
    linkedin: "",                      // ex.: "https://www.linkedin.com/in/seu-perfil"
    whatsapp: ""                       // só números com DDI, ex.: "5571999999999"
  },

  /* Frases que "digitam" no terminal do início */
  typed: [
    "SELECT valor FROM carreira WHERE area IN ('Fiscal','Dados','Automação');",
    "python sped_parser.py --livro entradas --difal on",
    "conciliar(xml_nfe, extrato_ofx)  # divergências em uma tela",
    "git commit -m \"aprendi algo novo hoje\""
  ],

  /* Projetos. Para adicionar: copie um bloco, mude o id e preencha.
     metric (opcional): número de destaque. Ex.: { v: "−12 h", l: "por mês" }
     link / demo (opcionais): URL do repositório e do projeto no ar. */
  projects: [
    {
      id: 1, area: "Fiscal", featured: true,
      title: "Gerador de livros fiscais (SPED)",
      tools: ["Python", "SPED EFD", "SAP ECC"],
      problem: "Montar o Livro Registro de Entradas manualmente a partir do SPED é lento e sujeito a erro.",
      method: "Parser do arquivo SPED EFD em Python, com regras de DIFAL, gerando os livros fiscais automaticamente.",
      result: "Conferência fiscal padronizada e repetível, sem retrabalho manual.",
      metric: { v: "", l: "" }, link: "", demo: ""
    },
    {
      id: 2, area: "Fiscal", featured: true,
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
      id: 4, area: "Dados",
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
    tools: [["Python", 88], ["SAP ECC", 85], ["Excel", 90], ["SQL", 72], ["Power BI", 70], ["Flask", 68], ["API Google Maps", 65], ["JavaScript", 60]],
    fiscal: [["SPED EFD", 90], ["NF-e / XML", 88], ["DIFAL", 85], ["OFX", 70]],
    /* Eixos do radar (0 a 100) */
    radar: [["Fiscal", 92], ["SAP", 85], ["Python", 85], ["SQL", 72], ["BI", 70], ["Automação", 82], ["Web", 60]]
  },

  /* Diário de evolução: a alma do portfólio. Um registro por dia de estudo ou entrega
     acende o mapa de atividade. Troque os exemplos pelos seus (apague "exemplo: true").
     Formato da data: AAAA-MM-DD.  No Modo editor há um formulário rápido para adicionar. */
  diary: [
    { date: "2026-11-27", text: "Reestruturei meu portfólio: agora todo o conteúdo vem de um único arquivo editável.", tags: ["JavaScript", "Portfólio"], exemplo: true },
    { date: "2026-11-26", text: "Estudei agrupamentos e JOINs em SQL aplicados a notas fiscais.", tags: ["SQL"], exemplo: true },
    { date: "2026-11-25", text: "Melhorei o parser de SPED para tratar registros de DIFAL.", tags: ["Python", "SPED EFD"], exemplo: true }
  ],

  /* Trajetória */
  timeline: [
    { when: "2022", title: "Ciências Contábeis", text: "Formado pela UNIFACS." },
    { when: "2022 a hoje", title: "Analista Fiscal e Key-User SAP MM", text: "Web Nordeste (Petróleo e Gás), Salvador. Obrigações fiscais, SAP ECC e SPED no dia a dia." },
    { when: "Hoje", title: "Dados e automação", text: "Construindo ferramentas em Python para automatizar a rotina fiscal e de dados, e aprendendo em público todos os dias." }
  ],

  /* Tour guiado para recrutadores: [id da seção, texto] */
  tour: [
    ["inicio", "Olá! Este relatório resume meu perfil: fiscal na prática e dados no código."],
    ["projetos", "Clique nos gráficos para filtrar. Abra um projeto para ver problema, método e resultado."],
    ["habilidades", "Minhas ferramentas. Clique em uma para ver onde ela foi usada."],
    ["evolucao", "Aqui está a evolução: um mapa de atividade com o que aprendo e entrego."],
    ["lab", "Teste o laboratório: suba um CSV e veja insights e gráfico em segundos, tudo no seu navegador."],
    ["contato", "Gostou? Fale comigo por aqui ou salve este portfólio em PDF."]
  ]
};
