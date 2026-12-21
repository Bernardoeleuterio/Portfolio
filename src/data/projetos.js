import despesasImg from "../assets/projetos/despesas.png";
import vagasImg from "../assets/projetos/vagas.jpg";

const GH = "https://github.com/Bernardoeleuterio";

// Projetos em destaque: os mais completos, com problema real por trás.
export const destaques = [
  {
    titulo: "Sistema de Estoque e Financeiro — Montesc",
    tag: "Em produção · Extensão universitária",
    resumo:
      "Sistema de estoque, ordens de serviço e financeiro feito para uma empresa de instalação elétrica de Itajaí. Levantei os requisitos com o cliente, implantei e treinei a equipe presencialmente.",
    pontos: [
      "Regras de negócio no banco (triggers e funções PL/pgSQL) com Row Level Security",
      "Fluxo de caixa, DRE, curva ABC e leitura de código de barras",
      "101 testes automatizados das regras e das permissões",
      "280 horas em 15 semanas, do requisito ao treinamento",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "PL/pgSQL"],
    repo: `${GH}/Projeto-Extensao-Montesc`,
    visual: {
      tipo: "terminal",
      linhas: [
        { p: "$", t: "./tests/rodar_testes.sh" },
        { t: "recriando o banco de teste..." },
        { t: "aplicando 8 migrations" },
        { t: "✓ regras de estoque e ordens de serviço", c: "ok" },
        { t: "✓ financeiro: caixa, DRE, curva ABC", c: "ok" },
        { t: "✓ Row Level Security por perfil", c: "ok" },
        { t: "101 testes, 0 falhas", c: "ok" },
      ],
    },
  },
  {
    titulo: "Buscador de Vagas",
    tag: "Em uso diário · Automação",
    resumo:
      "Um app que procura vaga de emprego por mim todo dia: busca em três fontes, tira as repetidas, filtra pelo meu perfil, dá uma nota de 0 a 100 e manda as 10 melhores no Telegram às 8h.",
    pontos: [
      "Coletores da Gupy, Remotar e GitHub com a mesma interface — se um cai, os outros seguem",
      "Nota explicada (\"+20 Python no título; −15 pede Java\") e detecção de vaga-fantasma",
      "Bot no Telegram com comandos e botões, via Supabase Edge Function",
      "Roda sozinho no GitHub Actions, com testes em Python, Postgres e TypeScript",
    ],
    stack: ["Python", "SQLAlchemy", "Supabase", "Deno", "GitHub Actions", "Telegram API"],
    repo: `${GH}/buscador-de-vagas`,
    visual: { tipo: "celular", img: vagasImg, alt: "Bot do Telegram listando vagas com nota" },
  },
  {
    titulo: "Gerenciador de Despesas",
    tag: "PWA · Demo online",
    resumo:
      "App para a família lançar gastos em segundos — digitando \"50 ifood\" — e ver no fim do mês quanto gastou, em quê e por quem. A demo usa uma família de exemplo, e nada sai do navegador.",
    pontos: [
      "Lançamento por texto livre: \"600 geladeira 10x cartão\" vira 10 parcelas",
      "Orçamento por categoria, faturas de cartão, relatórios e busca por tags",
      "Login por convite e isolamento por família com RLS",
      "Testes ponta a ponta com Playwright, tema claro e escuro",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "PWA", "Playwright"],
    repo: `${GH}/Gerenciador-de-Despesas`,
    live: "https://gerenciador-de-despesas-demo.vercel.app/",
    visual: { tipo: "celular", img: despesasImg, alt: "Tela do mês no Gerenciador de Despesas" },
  },
  {
    titulo: "KORA",
    tag: "IA · Assistente pessoal",
    resumo:
      "Assistente pessoal com voz, no estilo HUD: conversa por texto ou WebSocket, lê minha agenda do Google, busca nas minhas notas do Obsidian e faz um briefing do dia falado.",
    pontos: [
      "LLM com ferramentas (tool calling) via Gemini e OpenRouter",
      "Busca semântica nas notas e histórico de conversa",
      "Síntese de voz, PWA instalável e acesso protegido por token",
      "Backend FastAPI em Docker, com suíte de testes em pytest",
    ],
    stack: ["Python", "FastAPI", "WebSocket", "Gemini", "Docker", "PWA"],
    repo: `${GH}/KORA`,
    visual: {
      tipo: "terminal",
      titulo: "kora — exemplo de conversa",
      linhas: [
        { p: "você", t: "kora, como está meu dia?" },
        { p: "kora", t: "Bom dia! Você tem 2 compromissos:", c: "ai" },
        { t: "  14h — reunião do projeto de extensão", c: "ai" },
        { t: "  19h — aula de Engenharia de Software", c: "ai" },
        { t: "  e 3 vagas novas com nota acima de 70.", c: "ai" },
      ],
    },
  },
];

// Outros projetos: menores, acadêmicos ou experimentos.
export const outros = [
  {
    titulo: "Video Translator",
    desc: "App desktop que transcreve vídeos com Whisper large-v3 (com GPU/CUDA) e gera legendas .srt traduzidas para pt-BR, com fila e interface web local.",
    stack: ["Python", "faster-whisper", "CustomTkinter", "FFmpeg"],
    repo: `${GH}/Video-Translator`,
  },
  {
    titulo: "Meu Bebê",
    desc: "App web para acompanhar os cuidados do bebê: fraldas, sono e amamentação, com histórico, edição e suporte a idiomas.",
    stack: ["React", "Material UI", "i18next"],
    repo: `${GH}/Meu-Bebe`,
    live: "https://meu-bebe-snowy.vercel.app/",
  },
  {
    titulo: "Chatbot FURIA",
    desc: "Desafio técnico da FURIA Tech: chatbot para fãs do time de CS, com correspondência de palavras-chave e normalização de acentos.",
    stack: ["React", "Vite", "JavaScript"],
    repo: `${GH}/ChatBot-Furia`,
  },
  {
    titulo: "API REST de Tarefas",
    desc: "API REST em Java com Javalin para gerenciar tarefas, com testes JUnit e um cliente Java que consome a API.",
    stack: ["Java", "Javalin", "JUnit", "Gradle"],
    repo: `${GH}/AT-DSWT-Java`,
  },
  {
    titulo: "Loja de Bolos",
    desc: "Consultas com INNER, LEFT e RIGHT JOIN sobre um banco PostgreSQL de uma loja, usando SQLAlchemy.",
    stack: ["Python", "PostgreSQL", "SQLAlchemy"],
    repo: `${GH}/Loja_Bolos`,
  },
  {
    titulo: "Este portfólio",
    desc: "Feito com React e Vite, sem bibliotecas de UI: animações com IntersectionObserver e CSS puro.",
    stack: ["React", "Vite", "CSS"],
    repo: `${GH}/Portfolio`,
  },
];
