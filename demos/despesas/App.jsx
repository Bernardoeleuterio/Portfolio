import { useEffect, useLayoutEffect } from 'react'
import { BarraDaDemo } from '../_comum/BarraDaDemo.jsx'
import { PortaDaDemo } from './original/componentes/demo.tsx'
import * as busca from './original/app/busca/page.tsx'
import * as cartoes from './original/app/cartoes/page.tsx'
import * as contasFixas from './original/app/contas-fixas/page.tsx'
import * as entrar from './original/app/entrar/page.tsx'
import * as historico from './original/app/historico/page.tsx'
import * as importar from './original/app/importar/page.tsx'
import * as inicio from './original/app/page.tsx'
import * as membros from './original/app/membros/page.tsx'
import * as orcamento from './original/app/orcamento/page.tsx'
import * as relatorios from './original/app/relatorios/page.tsx'
import * as telegram from './original/app/telegram/page.tsx'
import Link from './pontes/link.jsx'
import { ProtecaoDeErro } from './ProtecaoDeErro.jsx'
import { rolarSeMudouDeTela, usePathname } from './pontes/roteador.js'

// No Gerenciador, o Next monta esta lista pelas pastas de src/app
const PAGINAS = {
  '/': inicio,
  '/busca': busca,
  '/cartoes': cartoes,
  '/contas-fixas': contasFixas,
  '/entrar': entrar,
  '/historico': historico,
  '/importar': importar,
  '/membros': membros,
  '/orcamento': orcamento,
  '/relatorios': relatorios,
  '/telegram': telegram,
}

function NaoAchei() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Página não encontrada</h1>
      <Link href="/" className="w-fit text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
        ← Início
      </Link>
    </main>
  )
}

/** O papel do layout.tsx do Gerenciador, com a barra das demos no lugar da faixa dele. */
export default function App() {
  const caminho = usePathname()
  const pagina = Object.hasOwn(PAGINAS, caminho) ? PAGINAS[caminho] : null
  const Tela = pagina?.default ?? NaoAchei

  useLayoutEffect(rolarSeMudouDeTela, [caminho])
  useEffect(() => {
    document.title = pagina?.metadata?.title ?? 'Gerenciador de Despesas'
  }, [pagina])

  return (
    <>
      <BarraDaDemo />
      {/* A cada tela, uma proteção nova: a falha de uma não prende as outras */}
      <ProtecaoDeErro key={caminho}>
        {pagina && <PortaDaDemo />}
        <Tela />
      </ProtecaoDeErro>
    </>
  )
}
