import { http } from '@/lib/http'

export interface LoginForm {
  email: string
  password: string
}

export const login = async (form: LoginForm) => {
  const { data } = await http.post<{ token: { value: string } }>('/login', form)
  return data.token.value
}

export const logout = () => http.post('/logout')
