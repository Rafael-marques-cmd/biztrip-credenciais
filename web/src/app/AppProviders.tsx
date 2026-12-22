import { type QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Tooltip } from 'radix-ui'
import type { ReactNode } from 'react'
import { ToastProvider } from '@/components/ui/Toast'
import { applyGlobalStyles } from '@/styles/global'

export function AppProviders({ queryClient, children }: { queryClient: QueryClient; children: ReactNode }) {
  applyGlobalStyles()

  return (
    <QueryClientProvider client={queryClient}>
      <Tooltip.Provider delayDuration={200}>
        <ToastProvider>{children}</ToastProvider>
      </Tooltip.Provider>
    </QueryClientProvider>
  )
}
