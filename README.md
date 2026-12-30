# Portfólio — Bernardo Eleuterio

Meu portfólio de desenvolvedor, feito com React e Vite, sem biblioteca de UI.

**No ar:** https://portfolio-three-sable-45.vercel.app

## Seções

- **Início** — apresentação com efeito de digitação
- **Sobre** — formação, números e tecnologias
- **Projetos** — 4 em destaque (Estoque, Serviços e Financeiro, Buscador de Vagas, Gerenciador de Despesas, KORA) e outros menores
- **Jornada** — linha do tempo
- **Contato** — e-mail (com botão de copiar), WhatsApp, LinkedIn e GitHub

Os projetos ficam em [`src/data/projetos.js`](src/data/projetos.js): para adicionar ou trocar um, é só editar a lista.

## Demos

Projetos com `demo` na lista abrem numa página própria do portfólio, só no navegador e com dados inventados. Cada pasta de [`demos/`](demos) com um `index.html` vira uma página, com CSS e JavaScript separados dos do portfólio:

- [`demos/despesas`](demos/despesas/LEIA-ME.md) — Gerenciador de Despesas, em `/demos/despesas/`
- [`demos/kora`](demos/kora/LEIA-ME.md) — KORA, em `/demos/kora/`, com respostas prontas

Para uma demo nova: crie a pasta com o `index.html`, use a `BarraDaDemo` de `demos/_comum`, repita no [`vercel.json`](vercel.json) a regra de `rewrites` com o nome dela (só se ela tiver endereços internos) e ponha `demo: "/demos/nome/"` no projeto. A CSP de `/demos/` já vale para todas: nenhuma conversa com outro site.

## Rodar localmente

```bash
npm install
npm run dev
```

## Stack

React 19 · Vite · CSS puro · react-icons
