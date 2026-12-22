import { describe, expect, it } from 'vitest'
import { credential, primeParameters } from '@/test/fixtures'
import { toCreatePayload, toFormPath, toUpdatePayload } from './mapping'

const form = (values: Record<string, string>) => ({ description: ' Nome ', service_type: 'hotel', values })

describe('toCreatePayload', () => {
  it('envia todos os parâmetros atuais, na ordem, e ignora valores de outro fornecedor', () => {
    expect(toCreatePayload(form({ antigo: 'x', 'p-secret': ' s ', 'p-key': 'k' }), primeParameters)).toEqual({
      description: 'Nome',
      service_type: 'hotel',
      parameters: [
        { credential_parameter_uuid: 'p-key', value: 'k' },
        { credential_parameter_uuid: 'p-secret', value: 's' },
        { credential_parameter_uuid: 'p-url', value: null },
      ],
    })
  })
})

describe('toUpdatePayload', () => {
  const uuids = (values: Record<string, string>) =>
    toUpdatePayload(form(values), credential.credential_values).credentials.map(({ uuid }) => uuid)

  it('omite senha em branco e envia a preenchida', () => {
    expect(uuids({ 'p-key': 'k', 'p-secret': '  ' })).toEqual(['v-key', 'v-url'])
    expect(uuids({ 'p-key': 'k', 'p-secret': 'nova' })).toEqual(['v-key', 'v-secret', 'v-url'])
  })
})

describe('toFormPath', () => {
  it.each([
    ['description', 'description'],
    ['service_type', 'service_type'],
    ['parameters.1.value', 'values.b'],
    ['credentials.0.value', 'values.a'],
    ['parameters.9.value', null],
    ['parameters', null],
    ['provider', null],
  ])('%s → %s', (key, expected) => {
    expect(toFormPath(key, ['a', 'b'])).toBe(expected)
  })
})
