import type { ReactNode } from 'react'
import { styled } from '@/styles/stitches.config'

const Root = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '$3',
  padding: '64px $5',
  textAlign: 'center',
})
const Title = styled('h2', { fontSize: '$lg', fontWeight: 700 })
const Text = styled('p', { maxWidth: 440, color: '$textMuted' })

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  /** Anuncia o conteúdo na hora; use em erros. */
  alert?: boolean
}

export function EmptyState({ title, description, action, alert = false }: EmptyStateProps) {
  return (
    <Root role={alert ? 'alert' : undefined}>
      <Title>{title}</Title>
      {description && <Text>{description}</Text>}
      {action}
    </Root>
  )
}
