/**
 * No lugar de tudo o que fala com o Supabase. A demo nunca passa por aqui, porque o modo é sempre "demo"; se um dia
 * passar, dá erro em vez de procurar um servidor.
 */
function recusar() {
  throw new Error('A demonstração não tem servidor.')
}

export {
  recusar as FormularioDeEntrada,
  recusar as exigirConfigSupabase,
  recusar as supabaseDoNavegador,
  recusar as sair,
}
