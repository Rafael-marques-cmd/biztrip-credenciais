import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw/http'
import { describe, expect, it } from 'vitest'
import { credential, page } from '@/test/fixtures'
import { api } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'
import { server } from '@/test/server'

describe('Lista de credenciais', () => {
  it('mostra carregamento e depois os cards', async () => {
    renderApp()

    expect(await screen.findByRole('status', { name: 'Carregando credenciais' })).toBeInTheDocument()
    const card = await screen.findByRole('listitem')
    expect(card).toHaveTextContent('Conta principal')
    expect(card).toHaveTextContent('Hotel Prime')
    expect(within(card).getByRole('img', { name: 'Hotel' })).toBeInTheDocument()
  })

  it('permite tentar de novo depois de um erro', async () => {
    server.use(http.get(api('/credentials'), () => HttpResponse.json({}, { status: 500 }), { once: true }))
    const { user } = renderApp()

    await user.click(await screen.findByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('Conta principal')).toBeInTheDocument()
  })

  it('diferencia lista vazia de filtro sem resultado', async () => {
    server.use(http.get(api('/credentials'), () => HttpResponse.json(page([]))))
    const { user } = renderApp('/credenciais?name=xyz')

    expect(await screen.findByText('Nenhum resultado')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))

    expect(await screen.findByText('Nenhuma credencial cadastrada')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Buscar por nome' })).toHaveValue('')
  })

  it('pagina, e mudar um filtro volta para a página 1', async () => {
    const requests: string[] = []
    server.use(
      http.get(api('/credentials'), ({ request }) => {
        const { searchParams } = new URL(request.url)
        requests.push(`${searchParams.get('name')}|${searchParams.get('provider')}|${searchParams.get('page')}`)
        return HttpResponse.json(
          page([credential], { current_page: Number(searchParams.get('page')), last_page: 3, total: 25 }),
        )
      }),
    )
    const { router, user } = renderApp()

    expect(await screen.findByText('Página 1 de 3 · 25 credenciais')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Próximo' }))
    expect(await screen.findByText('Página 2 de 3 · 25 credenciais')).toBeInTheDocument()

    await user.type(screen.getByRole('searchbox', { name: 'Filtrar por fornecedor' }), 'prime')
    await waitFor(() => expect(requests.at(-1)).toBe('|prime|1'))
    expect(requests).toEqual(['||1', '||2', '|prime|1'])
    expect(router.state.location.search).toBe('?provider=prime')

    await user.type(screen.getByRole('searchbox', { name: 'Buscar por nome' }), 'conta')
    await waitFor(() => expect(requests.at(-1)).toBe('conta|prime|1'))
  })

  it('corrige página além da última', async () => {
    server.use(
      http.get(api('/credentials'), ({ request }) => {
        const current = Number(new URL(request.url).searchParams.get('page'))
        return HttpResponse.json(
          page(current > 2 ? [] : [credential], { current_page: current, last_page: 2, total: 11 }),
        )
      }),
    )
    const { router } = renderApp('/credenciais?page=9')

    expect(await screen.findByText('Página 2 de 2 · 11 credenciais')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?page=2')
  })
})

describe('Ativar e inativar', () => {
  const trackPatches = (status = 204) => {
    const calls: string[] = []
    server.use(
      http.patch(api('/credentials/cred-1/:action'), ({ params }) => {
        calls.push(String(params.action))
        return status === 204 ? new HttpResponse(null, { status }) : HttpResponse.json({}, { status })
      }),
    )
    return calls
  }
  const findSwitch = () => screen.findByRole('switch', { name: 'Credencial Conta principal ativa' })

  it('inativar pede confirmação, e cancelar não chama a API', async () => {
    const calls = trackPatches()
    const { user } = renderApp()

    await user.click(await findSwitch())
    const dialog = await screen.findByRole('alertdialog', { name: 'Inativar "Conta principal"?' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(calls).toEqual([])
    expect(await findSwitch()).toBeChecked()
  })

  it('inativa depois de confirmar', async () => {
    const calls = trackPatches()
    const { user } = renderApp()
    const toggle = await findSwitch()
    server.use(http.get(api('/credentials'), () => HttpResponse.json(page([{ ...credential, active: false }]))))

    await user.click(toggle)
    await user.click(await screen.findByRole('button', { name: 'Inativar' }))

    expect(await screen.findByText('Credencial inativada.')).toBeInTheDocument()
    expect(calls).toEqual(['inactive'])
    expect(await findSwitch()).not.toBeChecked()
    await waitFor(() => expect(toggle).toHaveFocus())
  })

  it('ativa direto pelo teclado', async () => {
    const calls = trackPatches()
    server.use(http.get(api('/credentials'), () => HttpResponse.json(page([{ ...credential, active: false }]))))
    const { user } = renderApp()

    ;(await findSwitch()).focus()
    await user.keyboard(' ')

    expect(await screen.findByText('Credencial ativada.')).toBeInTheDocument()
    expect(calls).toEqual(['active'])
  })

  it('sessão expirada ao inativar mostra um aviso só', async () => {
    server.use(
      http.patch(api('/credentials/cred-1/:action'), () =>
        HttpResponse.json({ message: 'Não autenticado.' }, { status: 401 }),
      ),
    )
    const { user, router } = renderApp()

    await user.click(await findSwitch())
    await user.click(await screen.findByRole('button', { name: 'Inativar' }))

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(screen.queryByText('Não autenticado.')).not.toBeInTheDocument()
  })

  it('falha mostra aviso e mantém o estado', async () => {
    trackPatches(500)
    const { user } = renderApp()

    await user.click(await findSwitch())
    await user.click(await screen.findByRole('button', { name: 'Inativar' }))

    expect(await screen.findByText(/servidor falhou/)).toBeInTheDocument()
    expect(await findSwitch()).toBeChecked()
  })
})
