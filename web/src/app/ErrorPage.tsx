import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

/** Rede de segurança para erros de renderização e falhas ao baixar uma página. */
export function ErrorPage() {
  return (
    <EmptyState
      alert
      title="Algo deu errado"
      description="Não foi possível mostrar esta página. Recarregue para tentar de novo."
      action={<Button onClick={() => window.location.reload()}>Recarregar</Button>}
    />
  )
}
