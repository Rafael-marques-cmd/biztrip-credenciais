import { AxiosError, type AxiosResponse } from 'axios'
import { describe, expect, it } from 'vitest'
import { parseApiError } from './apiError'

const failure = (status: number, data: unknown) =>
  new AxiosError('x', undefined, undefined, undefined, { status, data } as AxiosResponse)

describe('parseApiError', () => {
  it('separa a primeira mensagem de cada campo', () => {
    expect(parseApiError(failure(422, { message: 'Inválido', errors: { description: ['a', 'b'] } }))).toEqual({
      status: 422,
      message: 'Inválido',
      fields: { description: 'a' },
    })
  })

  it('não mostra detalhes internos em erro 5xx', () => {
    expect(parseApiError(failure(500, { message: 'SQLSTATE' })).message).toMatch(/servidor falhou/)
  })

  it('distingue falta de conexão de erro inesperado', () => {
    expect(parseApiError(new AxiosError('Network Error')).message).toMatch(/conexão/)
    expect(parseApiError(new Error('x')).message).toMatch(/Algo deu errado/)
  })
})
