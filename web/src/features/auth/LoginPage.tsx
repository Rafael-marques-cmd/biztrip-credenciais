import { yupResolver } from '@hookform/resolvers/yup'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router'
import * as yup from 'yup'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { parseApiError } from '@/lib/apiError'
import { session } from '@/lib/session'
import { SLOW_SERVER_MESSAGE, useSlowNotice } from '@/lib/useSlowNotice'
import { styled } from '@/styles/stitches.config'
import { login, type LoginForm } from './api'

const Main = styled('main', { display: 'grid', placeItems: 'center', minHeight: '100%', padding: '$5' })
const Form = styled('form', {
  display: 'flex',
  flexDirection: 'column',
  gap: '$5',
  width: '100%',
  maxWidth: 420,
  padding: '$8',
  borderRadius: '$md',
  background: '$surface',
})
const Title = styled('h1', { fontSize: '$lg', fontWeight: 700 })
const Muted = styled('p', { fontSize: '$sm', color: '$textMuted' })

const schema = yup.object({
  email: yup.string().trim().required('Informe o e-mail.').email('Informe um e-mail válido.'),
  password: yup.string().required('Informe a senha.'),
})

export function LoginPage() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { from?: string } | null }
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState } = useForm<LoginForm>({
    resolver: yupResolver(schema),
    defaultValues: { email: '', password: '' },
  })
  const { errors, isSubmitting } = formState
  const slow = useSlowNotice(isSubmitting)
  const destination = state?.from ?? '/credenciais'

  if (session.get() && !isSubmitting) return <Navigate to={destination} replace />

  const submit = handleSubmit(async (form) => {
    setError(null)
    try {
      session.set(await login(form))
      await navigate(destination, { replace: true })
    } catch (cause) {
      setError(parseApiError(cause).message)
    }
  })

  return (
    <Main>
      <Form onSubmit={submit} noValidate>
        <div>
          <Title>Entrar</Title>
          <Muted>Credenciais de fornecedores</Muted>
        </div>
        {error && <Alert>{error}</Alert>}
        <TextField
          label="E-mail"
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Senha"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={isSubmitting}>
          Entrar
        </Button>
        <Muted role="status">{slow && SLOW_SERVER_MESSAGE}</Muted>
      </Form>
    </Main>
  )
}
