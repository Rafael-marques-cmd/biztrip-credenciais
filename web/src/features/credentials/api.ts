import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Provider, ServiceType } from '@/features/providers/api'
import { http } from '@/lib/http'
import type { StoredValue, toCreatePayload, toUpdatePayload } from './mapping'

export interface Credential {
  credential_uuid: string
  description: string
  service_type: ServiceType
  active: boolean
  provider: Provider
  credential_values: StoredValue[]
}

export interface CredentialFilters {
  name: string
  provider: string
  page: number
}

interface CredentialPage {
  data: Credential[]
  meta: { current_page: number; last_page: number; per_page: number; total: number }
}

export const useCredentials = (filters: CredentialFilters) =>
  useQuery({
    queryKey: ['credentials', 'list', filters],
    queryFn: async () => (await http.get<CredentialPage>('/credentials', { params: filters })).data,
    keepPreviousData: true,
  })

/** Sem cache: o formulário copia os valores ao abrir e não pode partir de dados antigos. */
export const useCredential = (uuid: string) =>
  useQuery({
    queryKey: ['credentials', 'detail', uuid],
    queryFn: async () => (await http.get<{ data: Credential }>(`/credentials/${uuid}`)).data.data,
    cacheTime: 0,
    staleTime: Infinity,
  })

const useInvalidateCredentials = () => {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['credentials', 'list'] })
}

export function useCreateCredential() {
  const invalidate = useInvalidateCredentials()
  return useMutation({
    mutationFn: ({ providerUuid, payload }: { providerUuid: string; payload: ReturnType<typeof toCreatePayload> }) =>
      http.post(`/credentials/providers/${providerUuid}`, payload),
    onSuccess: () => void invalidate(),
  })
}

export function useUpdateCredential(uuid: string) {
  const invalidate = useInvalidateCredentials()
  return useMutation({
    mutationFn: (payload: ReturnType<typeof toUpdatePayload>) => http.put(`/credentials/${uuid}`, payload),
    onSuccess: () => void invalidate(),
  })
}

export function useSetCredentialActive(uuid: string) {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateCredentials()
  return useMutation({
    mutationFn: (active: boolean) => http.patch(`/credentials/${uuid}/${active ? 'active' : 'inactive'}`),
    onSuccess: (_response, active) => {
      // A API já confirmou: atualiza a tela sem esperar a nova busca.
      queryClient.setQueriesData<CredentialPage>(
        { queryKey: ['credentials', 'list'] },
        (page) =>
          page && {
            ...page,
            data: page.data.map((item) => (item.credential_uuid === uuid ? { ...item, active } : item)),
          },
      )
      void invalidate()
    },
  })
}
