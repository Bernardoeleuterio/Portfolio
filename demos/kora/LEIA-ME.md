# Demo da KORA

A tela da [KORA](https://github.com/Bernardoeleuterio/KORA), do commit `76c8bce` (`frontend/`), rodando no Vite do portfólio com um servidor de mentira dentro da página.

- `original/`: arquivos de `frontend/`, copiados **sem nenhuma mudança**. Vieram o globo, a conversa, os painéis e o resumo do dia. Ficaram de fora a voz, o microfone, a foto, mostrar a tela, a pesquisa na web, os avisos, os agentes, a entrada com senha e a instalação (`sw.js` e `manifest.json`).
- `ligacoes.js`: junta os scripts de `original/` em um módulo só, na ordem da KORA, e faz as poucas trocas que a demo precisa. Se um arquivo mudar e uma troca não couber mais, o build para e diz qual foi.
- `pontes/servidor.js`: o `WebSocket` e o `fetch` que a tela usa. Nada vai para a rede.
- `pontes/roteiro.js`: as conversas prontas. Tudo o que cria, marca ou apaga só acontece depois do "sim". A KORA de verdade pergunta sempre antes de apagar ou mudar, e cria sem perguntar quando o pedido é simples e direto; aqui ela pergunta sempre, para a regra aparecer. A exceção é "Desfaz isso", feito na hora, sem outro "sim". Na KORA de verdade também é assim com a última mudança, mas ela pede o "sim" se a mudança for de antes de o servidor reiniciar ou se, na mesma mensagem, ela tiver lido texto de outras pessoas. O que vale como "sim", "não" ou dúvida é igual ao `confirmacao.py` da KORA.
- `pontes/estado.js`: a agenda, as notas, os lembretes e a conversa, todos inventados. Tudo é guardado de uma vez só: recarregar a página no meio não separa uma ação da resposta dela.
- `pontes/formato.js`: confere o que estava guardado no navegador. Se algo estiver estragado, a demo recomeça.
- `pontes/conversa.js`: refaz a conversa quando a página recarrega (a KORA de verdade abre com a conversa vazia) e lembra qual pedido cada aba mostrou: com duas abas, o "sim" só vale para o pedido que a pessoa viu.
- `pontes/partes-de-fora.js`: o que a tela espera das partes que não vieram.
- `saida.jsx`: a barra das demos e o "Restaurar", ligados antes da tela para funcionarem mesmo se ela falhar.
- `index.html`, `main.jsx` e `demo.css`: a página da KORA sem os botões do que não funciona aqui, com a barra das demos, as perguntas prontas e o "Restaurar".

O que muda durante a visita fica no `localStorage`, em chaves que começam com `demo-kora:`, e recomeça no dia seguinte. A letra é a do sistema: a da KORA vem do Google, e as demos não conversam com outro site.

Para atualizar, copie de novo os arquivos de `original/`, rode o build e troque o commit aqui em cima.
