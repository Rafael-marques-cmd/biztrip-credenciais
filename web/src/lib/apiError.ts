import { isAxiosError } from 'axios'

export interface ApiError {
  status: number | null
  message: string
  fields: Record<string, string>
}
interface ErrorBody {
  message?: string
  errors?: Record<string, string[]>
}

export function parseApiError(error: unknown): ApiError {
  if (!isAxiosError<ErrorBody>(error)) return { status: null, message: 'Algo deu errado. Tente novamente.', fields: {} }
  const { response } = error
  if (!response)
    return {
      status: null,
      message: 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.',
      fields: {},
    }
  const fields = Object.fromEntries(
    Object.entries(response.data?.errors ?? {}).map(([key, messages]) => [key, messages[0] ?? '']),
  )
  const message =
    response.status >= 500
      ? 'O servidor falhou ao processar o pedido. Tente novamente em instantes.'
      : response.data?.message
  return { status: response.status, message: message ?? 'Não foi possível concluir a operação.', fields }
}
