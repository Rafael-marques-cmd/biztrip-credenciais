import type { Credential } from '@/features/credentials/api'
import type { Parameter, Provider } from '@/features/providers/api'

export const hotelPrime: Provider = {
  uuid: 'prov-prime',
  name: 'Hotel Prime',
  slug: 'hotel-prime',
  logo: null,
  service_type: 'hotel',
  active: true,
}
export const wooba: Provider = {
  ...hotelPrime,
  uuid: 'prov-wooba',
  name: 'Wooba',
  slug: 'wooba',
  service_type: 'flight',
}
export const inactiveProvider: Provider = {
  ...hotelPrime,
  uuid: 'prov-old',
  name: 'Antigo',
  slug: 'antigo',
  active: false,
}

const parameter = (uuid: string, title: string, input_type: string, required = true): Parameter => ({
  uuid,
  title,
  description: null,
  input_type,
  required,
})
export const primeParameters = [
  parameter('p-key', 'API Key', 'text'),
  parameter('p-secret', 'Secret', 'password'),
  parameter('p-url', 'URL de callback', 'url', false),
]
export const woobaParameters = [parameter('w-user', 'Usuário', 'text'), parameter('w-pass', 'Senha', 'password')]

export const credential: Credential = {
  credential_uuid: 'cred-1',
  description: 'Conta principal',
  service_type: 'hotel',
  active: true,
  provider: hotelPrime,
  credential_values: [
    { uuid: 'v-key', value: 'minha-chave', parameter: primeParameters[0] },
    { uuid: 'v-secret', value: '********', parameter: primeParameters[1] },
    { uuid: 'v-url', value: null, parameter: primeParameters[2] },
  ],
}

export const page = (data: Credential[], meta: { current_page?: number; last_page?: number; total?: number } = {}) => ({
  data,
  meta: { current_page: 1, last_page: 1, per_page: 10, total: data.length, ...meta },
})
