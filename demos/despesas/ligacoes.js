import { dirname, relative, resolve } from 'node:path'
import { normalizePath } from 'vite'

const aqui = import.meta.dirname
const original = resolve(aqui, 'original')
// Com "/" até no Windows: escrito de dois jeitos, o mesmo arquivo viraria dois, cada um com o seu estado.
const ponte = (arquivo) => normalizePath(resolve(aqui, 'pontes', arquivo))

const PACOTES = {
  'next/link': ponte('link.jsx'),
  'next/navigation': ponte('roteador.js'),
}

// Arquivos do Gerenciador que não vieram para cá
const AUSENTES = {
  'lib/supabase/config': ponte('sem-servidor.js'),
  'lib/supabase/navegador': ponte('sem-servidor.js'),
  'app/entrar/entrar': ponte('sem-servidor.js'),
  'lib/dados/supabase': ponte('sem-repositorio.js'),
}

/** Liga o código do Gerenciador, copiado sem mudança, ao Vite. Só vale para quem importa de dentro desta pasta. */
export function despesas() {
  return {
    name: 'demo-despesas',
    enforce: 'pre',
    config: () => ({
      define: {
        'process.env.NEXT_PUBLIC_MODO': '"demo"',
        'process.env.NEXT_PUBLIC_SUPABASE_URL': 'undefined',
        'process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY': 'undefined',
      },
    }),
    resolveId(pedido, quem) {
      if (!quem || !normalizePath(quem).startsWith(`${normalizePath(original)}/`)) return null
      if (Object.hasOwn(PACOTES, pedido)) return PACOTES[pedido]
      const doProjeto = pedido.startsWith('@/')
      if (!doProjeto && !pedido.startsWith('.')) return null
      const alvo = doProjeto ? resolve(original, pedido.slice(2)) : resolve(dirname(quem), pedido)
      const nome = normalizePath(relative(original, alvo))
      if (Object.hasOwn(AUSENTES, nome)) return AUSENTES[nome]
      return doProjeto ? this.resolve(normalizePath(alvo), quem, { skipSelf: true }) : null
    },
  }
}
