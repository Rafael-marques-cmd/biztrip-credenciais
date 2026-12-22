import axios, { isAxiosError } from 'axios'
import { session } from './session'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { Accept: 'application/json' },
  timeout: 90_000, // o plano gratuito pode levar ~1 min para acordar
})

http.interceptors.request.use((config) => {
  const token = session.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let onUnauthorized: () => void = () => {}
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler
}

http.interceptors.response.use(undefined, (error: unknown) => {
  // 401 no próprio login significa senha errada, não sessão expirada.
  if (isAxiosError(error) && error.response?.status === 401 && error.config?.url !== '/login') {
    session.clear()
    onUnauthorized()
  }
  return Promise.reject(error)
})
