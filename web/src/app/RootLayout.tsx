import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { useToast } from '@/components/ui/toastContext'
import { setUnauthorizedHandler } from '@/lib/http'

export function RootLayout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const toast = useToast()

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void navigate('/login', { replace: true })
      queryClient.clear()
      toast('Sua sessão expirou. Entre novamente.', 'error')
    })
    return () => setUnauthorizedHandler(() => {})
  }, [navigate, queryClient, toast])

  return <Outlet />
}
