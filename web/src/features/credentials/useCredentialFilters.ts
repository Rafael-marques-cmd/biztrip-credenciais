import { useSearchParams } from 'react-router'
import type { CredentialFilters } from './api'

const toPage = (value: string | null) => {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/** Filtros e página moram na URL: o link é compartilhável e o botão voltar funciona. */
export function useCredentialFilters() {
  const [params, setParams] = useSearchParams()

  const filters: CredentialFilters = {
    name: params.get('name') ?? '',
    provider: params.get('provider') ?? '',
    page: toPage(params.get('page')),
  }

  const setPage = (page: number, options?: { replace: boolean }) =>
    setParams((current) => {
      current.set('page', String(page))
      return current
    }, options)

  /** Mudar um filtro sempre volta para a página 1. */
  const setFilter = (key: 'name' | 'provider', value: string) =>
    setParams(
      (current) => {
        if (value) current.set(key, value)
        else current.delete(key)
        current.delete('page')
        return current
      },
      { replace: true },
    )

  const clear = () => setParams({}, { replace: true })

  return { filters, setPage, setFilter, clear }
}
