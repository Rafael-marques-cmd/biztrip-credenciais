import type { UseFormReturn } from 'react-hook-form'
import { parseApiError } from '@/lib/apiError'
import { type FormValues, toFormPath } from './mapping'

/**
 * Leva cada erro 422 ao campo correspondente e foca o primeiro.
 * Devolve o texto do alerta geral, ou null quando tudo coube nos campos.
 */
export function applyApiErrors(
  form: UseFormReturn<FormValues>,
  error: unknown,
  sentParameterUuids: string[],
): string | null {
  const { message, fields } = parseApiError(error)
  const general: string[] = []
  let focused = false

  for (const [key, text] of Object.entries(fields)) {
    const path = toFormPath(key, sentParameterUuids)
    if (path === null) {
      general.push(text)
      continue
    }
    form.setError(path, { type: 'server', message: text }, { shouldFocus: !focused })
    focused = true
  }

  if (general.length > 0) return general.join(' ')
  return focused ? null : message
}
