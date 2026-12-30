# Demo do Gerenciador de Despesas

O modo demonstração do [Gerenciador de Despesas](https://github.com/Bernardoeleuterio/Gerenciador-de-Despesas), do commit `36e0d6a` (23/12/2026), rodando no Vite do portfólio.

- `original/`: arquivos de `src/`, copiados **sem nenhuma mudança**. Só vieram os que as telas usam; o servidor, o Supabase e a API do Telegram ficaram de fora.
- `pontes/`: o que substitui o Next (`next/link`, `next/navigation`) e o que ficou de fora.
- `ligacoes.js`: liga uma coisa à outra no Vite, só para quem está nesta pasta.
- `App.jsx`, `index.html` e `estilo.css`: o papel do `layout.tsx` e do `globals.css` do Gerenciador, com a barra das demos no lugar da faixa dele.

Os dados são de uma família inventada e ficam no `localStorage`, em chaves que começam com `gerenciador-de-despesas:`.

Para atualizar, copie de novo os arquivos de `original/`, confira se surgiu algum import novo e troque o commit aqui em cima.
