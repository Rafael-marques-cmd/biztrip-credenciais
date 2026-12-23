import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw/http'
import { describe, expect, it } from 'vitest'
import { credential, wooba, woobaParameters } from '@/test/fixtures'
import { api } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'
import { server } from '@/test/server'

type User = ReturnType<typeof renderApp>['user']

const choose = async (user: User, field: string, option: string) => {
  const trigger = await screen.findByRole('combobox', { name: field })
  await waitFor(() => expect(trigger).toBeEnabled())
  await user.click(trigger)
  await user.click(await screen.findByRole('option', { name: option }))
}

const openCreate = async () => {
  const { user } = renderApp()
  await user.click(await screen.findByRole('button', { name: 'Nova credencial' }))
  await screen.findByRole('dialog', { name: 'Nova credencial' })
  return user
}

const captureBodies = (method: 'post' | 'put', path: string, respond: () => Response) => {
  const bodies: unknown[] = []
  server.use(
    http[method](api(path), async ({ request }) => {
      bodies.push(await request.json())
      return respond()
    }),
  )
  return bodies
}

describe('Criar credencial', () => {
  it('trocar o fornecedor troca os campos, mantém o nome e não envia valores antigos', async () => {
    const bodies = captureBodies('post', '/credentials/providers/prov-prime', () =>
      HttpResponse.json({ data: credential }, { status: 201 }),
    )
    const user = await openCreate()

    await user.type(screen.getByLabelText('Nome da credencial'), 'Matriz')
    await choose(user, 'Fornecedor', 'Wooba')
    await user.type(await screen.findByLabelText('Usuário'), 'usuario-antigo')

    await choose(user, 'Fornecedor', 'Hotel Prime')
    await user.type(await screen.findByLabelText('API Key'), 'chave')
    await user.type(screen.getByLabelText('Secret'), 'segredo')
    expect(screen.queryByLabelText('Usuário')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Nome da credencial')).toHaveValue('Matriz')
    // Fornecedor com um tipo só: já vem selecionado.
    expect(screen.getByRole('combobox', { name: 'Tipo de serviço' })).toHaveTextContent('Hotel')

    await user.dblClick(screen.getByRole('button', { name: 'Adicionar' }))

    expect(await screen.findByText('Credencial criada.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(bodies).toEqual([
      {
        description: 'Matriz',
        service_type: 'hotel',
        parameters: [
          { credential_parameter_uuid: 'p-key', value: 'chave' },
          { credential_parameter_uuid: 'p-secret', value: 'segredo' },
          { credential_parameter_uuid: 'p-url', value: null },
        ],
      },
    ])
  })

  it('voltar ao fornecedor anterior começa com os campos vazios', async () => {
    const user = await openCreate()

    await choose(user, 'Fornecedor', 'Wooba')
    await user.type(await screen.findByLabelText('Usuário'), 'antigo')
    await choose(user, 'Fornecedor', 'Hotel Prime')
    await screen.findByLabelText('API Key')
    await choose(user, 'Fornecedor', 'Wooba')

    expect(await screen.findByLabelText('Usuário')).toHaveValue('')
    expect(screen.getByRole('combobox', { name: 'Tipo de serviço' })).toHaveTextContent('Selecione')
  })

  it('aponta obrigatórios e formato inválido sem chamar a API', async () => {
    const user = await openCreate()

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(await screen.findByText('Selecione o fornecedor.')).toBeInTheDocument()

    await choose(user, 'Fornecedor', 'Hotel Prime')
    await user.type(await screen.findByLabelText('URL de callback'), 'ftp://x')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(await screen.findByText('Informe o nome da credencial.')).toBeInTheDocument()
    expect(screen.getByLabelText('API Key')).toHaveAccessibleDescription('API Key é obrigatório.')
    expect(screen.getByLabelText('URL de callback')).toBeInvalid()
    expect(screen.getByLabelText('Nome da credencial')).toHaveFocus()
  })

  it('leva o erro 422 ao campo certo, com foco, e o erro geral ao topo', async () => {
    captureBodies('post', '/credentials/providers/prov-prime', () =>
      HttpResponse.json(
        {
          message: 'Inválido',
          errors: { 'parameters.1.value': ['Segredo recusado.'], provider: ['Este fornecedor está inativo.'] },
        },
        { status: 422 },
      ),
    )
    const user = await openCreate()
    await user.type(screen.getByLabelText('Nome da credencial'), 'Matriz')
    await choose(user, 'Fornecedor', 'Hotel Prime')
    await user.type(await screen.findByLabelText('API Key'), 'chave')
    await user.type(screen.getByLabelText('Secret'), 'segredo')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Este fornecedor está inativo.')
    expect(screen.getByLabelText('Secret')).toHaveAccessibleDescription('Segredo recusado.')
    expect(screen.getByLabelText('Secret')).toHaveValue('segredo')
    expect(screen.getByRole('dialog', { name: 'Nova credencial' })).toBeInTheDocument()
  })

  it('foca o campo recusado quando não há erro geral', async () => {
    captureBodies('post', '/credentials/providers/prov-prime', () =>
      HttpResponse.json({ message: 'x', errors: { 'parameters.0.value': ['Chave recusada.'] } }, { status: 422 }),
    )
    const user = await openCreate()
    await user.type(screen.getByLabelText('Nome da credencial'), 'Matriz')
    await choose(user, 'Fornecedor', 'Hotel Prime')
    await user.type(await screen.findByLabelText('API Key'), 'chave')
    await user.type(screen.getByLabelText('Secret'), 'segredo')
    await user.click(screen.getByRole('button', { name: 'Adicionar' }))

    expect(await screen.findByText('Chave recusada.')).toBeInTheDocument()
    expect(screen.getByLabelText('API Key')).toHaveFocus()
  })

  it('fornecedor inativo aparece desabilitado', async () => {
    const user = await openCreate()
    const trigger = await screen.findByRole('combobox', { name: 'Fornecedor' })
    await waitFor(() => expect(trigger).toBeEnabled())
    await user.click(trigger)

    expect(await screen.findByRole('option', { name: 'Antigo (inativo)' })).toHaveAttribute('aria-disabled', 'true')
  })
})

describe('Editar credencial', () => {
  const openEdit = async () => {
    const { user } = renderApp()
    await user.click(await screen.findByRole('button', { name: 'Editar Conta principal' }))
    await screen.findByLabelText('Nome da credencial')
    return user
  }

  it('carrega preenchido e não envia a senha em branco', async () => {
    const bodies = captureBodies('put', '/credentials/cred-1', () => HttpResponse.json({ data: credential }))
    const user = await openEdit()

    expect(screen.getByLabelText('Fornecedor')).toHaveAttribute('readonly')
    expect(screen.getByLabelText('API Key')).toHaveValue('minha-chave')
    expect(screen.getByLabelText('Secret')).toHaveValue('')
    expect(screen.getByLabelText('Secret')).toHaveAccessibleDescription('Deixe em branco para manter o valor atual.')

    await user.clear(screen.getByLabelText('API Key'))
    await user.type(screen.getByLabelText('API Key'), 'nova-chave')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Credencial atualizada.')).toBeInTheDocument()
    expect(bodies).toEqual([
      {
        description: 'Conta principal',
        service_type: 'hotel',
        credentials: [
          { uuid: 'v-key', value: 'nova-chave' },
          { uuid: 'v-url', value: null },
        ],
      },
    ])
  })

  it('erro 422 respeita os campos realmente enviados', async () => {
    captureBodies('put', '/credentials/cred-1', () =>
      HttpResponse.json({ message: 'x', errors: { 'credentials.1.value': ['URL recusada.'] } }, { status: 422 }),
    )
    const user = await openEdit()
    await user.type(screen.getByLabelText('Nome da credencial'), ' nova')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    // Secret não foi enviado, então o índice 1 é a URL.
    expect(await screen.findByText('URL recusada.')).toBeInTheDocument()
    expect(screen.getByLabelText('URL de callback')).toHaveAccessibleDescription('URL recusada.')
  })

  it('só habilita Salvar enquanto houver diferença em relação ao registro', async () => {
    const user = await openEdit()
    const save = screen.getByRole('button', { name: 'Salvar' })
    const name = screen.getByLabelText('Nome da credencial')

    expect(save).toBeDisabled()
    await user.type(name, 'x')
    expect(save).toBeEnabled()
    await user.type(name, '{Backspace}')
    expect(save).toBeDisabled()
    await user.type(name, '  ')
    expect(save).toBeDisabled()
  })

  it('sem alteração não envia nem por submit direto, e clique duplo envia uma vez', async () => {
    const bodies = captureBodies('put', '/credentials/cred-1', () => HttpResponse.json({ data: credential }))
    const user = await openEdit()
    const save = screen.getByRole('button', { name: 'Salvar' })

    // false = o envio nativo do navegador também foi cancelado.
    expect(fireEvent.submit(save.closest('form')!)).toBe(false)

    await user.type(screen.getByLabelText('Secret'), 'novo-segredo')
    // Dois cliques no mesmo instante, sem renderização entre eles.
    act(() => {
      save.click()
      save.click()
    })

    expect(await screen.findByText('Credencial atualizada.')).toBeInTheDocument()
    expect(bodies).toHaveLength(1)
  })

  it('devolve o foco ao botão que abriu o modal', async () => {
    const user = await openEdit()
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'Editar Conta principal' })).toHaveFocus())
  })

  it('oferece todos os tipos de serviço do fornecedor', async () => {
    server.use(
      http.get(api('/credentials/cred-1'), () =>
        HttpResponse.json({
          data: {
            ...credential,
            provider: wooba,
            service_type: 'flight',
            credential_values: woobaParameters.map((parameter, i) => ({ uuid: `v${i}`, value: 'x', parameter })),
          },
        }),
      ),
    )
    const user = await openEdit()

    await choose(user, 'Tipo de serviço', 'Hotel')
    expect(screen.getByRole('combobox', { name: 'Tipo de serviço' })).toHaveTextContent('Hotel')
  })
})
