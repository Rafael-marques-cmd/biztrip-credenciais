import { http, HttpResponse } from 'msw/http'
import { credential, hotelPrime, inactiveProvider, page, primeParameters, wooba, woobaParameters } from './fixtures'

export const api = (path: string) => `${import.meta.env.VITE_API_URL}${path}`

export const handlers = [
  http.post(api('/login'), () =>
    HttpResponse.json({
      token: { type: 'Bearer', value: '1|token', created_at: '2026-12-22T12:00:00.000000Z' },
      user: { uuid: 'user-1', name: 'Usuário Teste', email: 'teste@biztrip.com.br' },
    }),
  ),
  http.post(api('/logout'), () => new HttpResponse(null, { status: 204 })),
  http.get(api('/providers'), () => HttpResponse.json({ data: [inactiveProvider, hotelPrime, wooba] })),
  http.get(api('/credentials/providers/prov-prime/parameters'), () =>
    HttpResponse.json({ data: { service_types: ['hotel'], parameters: primeParameters } }),
  ),
  http.get(api('/credentials/providers/prov-wooba/parameters'), () =>
    HttpResponse.json({ data: { service_types: ['flight', 'hotel'], parameters: woobaParameters } }),
  ),
  http.get(api('/credentials'), () => HttpResponse.json(page([credential]))),
  http.get(api('/credentials/cred-1'), () => HttpResponse.json({ data: credential })),
]
