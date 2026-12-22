import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw/http'
import { describe, expect, it } from 'vitest'
import { session } from '@/lib/session'
import { api } from '@/test/handlers'
import { renderApp } from '@/test/renderApp'
import { server } from '@/test/server'

const fillAndSubmit = async (user: ReturnType<typeof renderApp>['user']) => {
  await user.type(await screen.findByLabelText('E-mail'), 'teste@biztrip.com.br')
  await user.type(screen.getByLabelText('Senha'), 'password')
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('Login', () => {
  it('protege a lista e volta para o endereço pedido depois de entrar', async () => {
    const { router, user } = renderApp('/credenciais?name=conta', { signedIn: false })

    await fillAndSubmit(user)

    expect(await screen.findByText('Conta principal')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?name=conta')
    expect(session.get()).toBe('1|token')
  })

  it('mostra senha errada no formulário, sem falar em sessão expirada', async () => {
    server.use(
      http.post(api('/login'), () => HttpResponse.json({ message: 'E-mail ou senha inválidos.' }, { status: 401 })),
    )
    const { user } = renderApp('/login', { signedIn: false })

    await fillAndSubmit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
    expect(screen.getByLabelText('E-mail')).toHaveValue('teste@biztrip.com.br')
    expect(screen.queryByText(/sessão expirou/)).not.toBeInTheDocument()
  })

  it('valida os campos antes de chamar a API', async () => {
    const { user } = renderApp('/login', { signedIn: false })

    await user.click(await screen.findByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Informe o e-mail.')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Informe a senha.')
  })

  it('sessão expirada limpa o token e volta para o login', async () => {
    server.use(http.get(api('/credentials'), () => HttpResponse.json({ message: 'Não autenticado.' }, { status: 401 })))
    const { router } = renderApp()

    expect(await screen.findByText('Sua sessão expirou. Entre novamente.')).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(session.get()).toBeNull()
  })

  it('sair encerra a sessão', async () => {
    const { router, user } = renderApp()

    await user.click(await screen.findByRole('button', { name: 'Menu do usuário' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Sair' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(session.get()).toBeNull()
  })
})
