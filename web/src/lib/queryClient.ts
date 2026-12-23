import { QueryClient } from '@tanstack/react-query'
import { parseApiError } from './apiError'

const MAX_RETRIES = 2

function shouldRetry(failures: number, error: unknown) {
  const { status } = parseApiError(error)
  return failures < MAX_RETRIES && (status === null || status >= 500)
}

const silentLogger = { log: () => {}, warn: () => {}, error: () => {} }

export const createQueryClient = () =>
  new QueryClient({
    logger: silentLogger,
    defaultOptions: { queries: { staleTime: 30_000, retry: shouldRetry }, mutations: { retry: false } },
  })
