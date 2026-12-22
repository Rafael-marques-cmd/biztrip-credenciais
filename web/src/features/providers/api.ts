import { useQuery } from '@tanstack/react-query'
import { http } from '@/lib/http'

export type ServiceType = 'flight' | 'hotel' | 'car' | 'bus'

export interface Provider {
  uuid: string
  name: string
  slug: string
  logo: string | null
  service_type: ServiceType | null
  active: boolean
}

export interface Parameter {
  uuid: string
  title: string
  description: string | null
  input_type: string
  required: boolean
}

export interface ProviderParameters {
  service_types: ServiceType[]
  parameters: Parameter[]
}

export const useProviders = () =>
  useQuery({
    queryKey: ['providers'],
    queryFn: async () => (await http.get<{ data: Provider[] }>('/providers')).data.data,
  })

export const useProviderParameters = (uuid: string) =>
  useQuery({
    queryKey: ['providers', uuid, 'parameters'],
    queryFn: async () =>
      (await http.get<{ data: ProviderParameters }>(`/credentials/providers/${uuid}/parameters`)).data.data,
    enabled: !!uuid,
  })
