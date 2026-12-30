import { Component } from 'react'
import { botaoPrincipal } from './original/componentes/estilos.ts'
import { enderecoReal } from './pontes/roteador.js'

const PREFIXO = 'gerenciador-de-despesas:'

/** Esquece o que a demo guardou, que pode ser a causa da falha, e abre a entrada de novo. */
function recomecar() {
  for (const area of ['localStorage', 'sessionStorage']) {
    try {
      Object.keys(window[area])
        .filter((chave) => chave.startsWith(PREFIXO))
        .forEach((chave) => window[area].removeItem(chave))
    } catch {
      // Armazenamento bloqueado: não há o que esquecer
    }
  }
  window.location.assign(enderecoReal('/'))
}

/** Se uma tela falhar ao se desenhar, mostra um aviso no lugar dela, e não uma página em branco. */
export class ProtecaoDeErro extends Component {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    if (!this.state.falhou) return this.props.children
    return (
      <main role="alert" className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">Algo deu errado nesta tela</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Recomeçar apaga o que você mudou na demonstração e volta à família de exemplo.
        </p>
        <button type="button" className={`${botaoPrincipal} w-fit`} onClick={recomecar}>
          Recomeçar a demo
        </button>
      </main>
    )
  }
}
