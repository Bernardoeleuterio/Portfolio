import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const raiz = resolve(import.meta.dirname, '..')

/** As páginas do build: o portfólio e cada pasta de demos/ que tiver um index.html. */
export function paginas() {
  const demos = readdirSync(import.meta.dirname).filter((nome) => existsSync(join(import.meta.dirname, nome, 'index.html')))
  return {
    portfolio: resolve(raiz, 'index.html'),
    ...Object.fromEntries(demos.map((nome) => [nome, resolve(import.meta.dirname, nome, 'index.html')])),
  }
}

/** "/demos/x/:resto*", "/demos/(.*)" e "/((?!demos/).*)": só os formatos que o vercel.json usa. */
function regra(origem) {
  return new RegExp(`^${origem.replace(/\/:\w+\*/g, '(?:/.*)?')}$`)
}

/**
 * Faz o `npm run dev` e o `npm run preview` obedecerem ao vercel.json, para o que se testa aqui ser o que vai ao ar:
 * os endereços internos das demos (/demos/despesas/relatorios) e, no preview, os cabeçalhos com a CSP.
 */
export function comoNaVercel() {
  const { rewrites, headers } = JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8'))

  const atender = (pasta, comCabecalhos) => (req, res, next) => {
    const [caminho, busca] = req.url.split('?')
    if (comCabecalhos) {
      for (const { source, headers: lista } of headers) {
        if (regra(source).test(caminho)) lista.forEach(({ key, value }) => res.setHeader(key, value))
      }
    }
    // Como lá: um arquivo que existe vem antes da regra
    const arquivo = join(pasta, caminho)
    const existe = existsSync(arquivo) && statSync(arquivo).isFile()
    const destino = !existe && rewrites.find(({ source }) => regra(source).test(caminho))?.destination
    if (destino) req.url = busca === undefined ? destino : `${destino}?${busca}`
    next()
  }

  return {
    name: 'como-na-vercel',
    configureServer: (servidor) => void servidor.middlewares.use(atender(raiz, false)),
    configurePreviewServer: (servidor) =>
      void servidor.middlewares.use(atender(resolve(raiz, servidor.config.build.outDir), true)),
  }
}
