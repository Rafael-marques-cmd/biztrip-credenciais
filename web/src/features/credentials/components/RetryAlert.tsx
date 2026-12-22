import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { parseApiError } from '@/lib/apiError'

export function RetryAlert({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Alert>
      {parseApiError(error).message}{' '}
      <Button variant="ghost" onClick={onRetry}>
        Tentar novamente
      </Button>
    </Alert>
  )
}
