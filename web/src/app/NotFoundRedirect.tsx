import { Navigate } from 'react-router'

/** `/` e qualquer endereço desconhecido levam à lista. */
export function NotFoundRedirect() {
  return <Navigate to="/credenciais" replace />
}
