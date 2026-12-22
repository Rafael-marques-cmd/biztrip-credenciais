import type { RouteObject } from 'react-router'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { ErrorPage } from './ErrorPage'
import { LoadingPage } from './LoadingPage'
import { NotFoundRedirect } from './NotFoundRedirect'
import { RootLayout } from './RootLayout'

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: ErrorPage,
    HydrateFallback: LoadingPage,
    children: [
      { path: '/login', lazy: async () => ({ Component: (await import('@/features/auth/LoginPage')).LoginPage }) },
      {
        Component: RequireAuth,
        children: [
          {
            path: '/credenciais',
            lazy: async () => ({ Component: (await import('@/features/credentials/CredentialsPage')).CredentialsPage }),
          },
        ],
      },
      { path: '*', Component: NotFoundRedirect },
    ],
  },
]
