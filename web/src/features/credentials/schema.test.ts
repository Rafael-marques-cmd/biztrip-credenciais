import { describe, expect, it } from 'vitest'
import { buildSchema } from './schema'

const validate = (input_type: string, value: string | undefined, required = true) =>
  buildSchema([{ uuid: 'p', title: 'Campo', input_type, required }]).isValid({
    description: 'Nome',
    service_type: 'hotel',
    values: { p: value },
  })

describe('buildSchema', () => {
  it.each([
    ['text', 'abc', true],
    ['password', 's3nh@', true],
    ['email', 'a@example.com', true],
    ['email', 'a@', false],
    ['url', 'https://example.com', true],
    ['url', 'http://localhost', true],
    ['url', 'ftp://example.com', false],
    ['url', 'javascript:alert(1)', false],
    ['number', '-10.5', true],
    ['number', '10,5', false],
    ['number', '1e5', false],
    ['tipo-novo', 'qualquer', true],
  ])('%s com "%s" → %s', async (type, value, expected) => {
    expect(await validate(type, value)).toBe(expected)
  })

  it.each(['text', 'password', 'email', 'url', 'number'])('%s vazio só passa quando opcional', async (type) => {
    expect(await validate(type, '')).toBe(false)
    expect(await validate(type, undefined)).toBe(false)
    expect(await validate(type, '', false)).toBe(true)
  })

  it('exige nome e tipo de serviço', async () => {
    const error = await buildSchema([])
      .validate({ description: ' ', service_type: '' }, { abortEarly: false })
      .catch((cause: { errors: string[] }) => cause.errors)
    expect(error).toEqual(expect.arrayContaining(['Informe o nome da credencial.', 'Selecione o tipo de serviço.']))
  })
})
