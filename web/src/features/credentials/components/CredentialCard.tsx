import { PencilSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { IconButton } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Modal'
import { Switch } from '@/components/ui/Switch'
import { useToast } from '@/components/ui/toastContext'
import { parseApiError } from '@/lib/apiError'
import { styled } from '@/styles/stitches.config'
import { type Credential, useSetCredentialActive } from '../api'
import { ServiceIcon } from './ServiceIcon'

const Card = styled('li', {
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  alignItems: 'center',
  gap: '$4',
  minHeight: 80,
  padding: '$3 $5',
  border: '2px solid $border',
  borderRadius: '$md',
  background: '$surface',
  variants: { active: { true: { borderColor: '$primary600' } } },
  '@mobile': { gridTemplateColumns: '1fr' },
})
const Details = styled('dl', {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: '$4',
  '@mobile': { gridTemplateColumns: '1fr', gap: '$3' },
  '& dt': { fontSize: '$xs', fontWeight: 700, color: '$textMuted' },
  '& dd': { display: 'flex', alignItems: 'center', gap: '$2', minHeight: 28, overflowWrap: 'anywhere' },
  '& dd > span': { minWidth: 0 },
})
const Logo = styled('img', { flexShrink: 0, width: 28, height: 28, borderRadius: '$md', objectFit: 'contain' })
const Initials = styled('span', {
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  width: 28,
  height: 28,
  borderRadius: '$md',
  background: '$primary100',
  color: '$primary700',
  fontSize: '$xs',
  fontWeight: 700,
})
const Actions = styled('div', {
  display: 'flex',
  alignItems: 'center',
  gap: '$3',
  '@mobile': { justifyContent: 'space-between', paddingTop: '$2', borderTop: '1px solid $border' },
})
const Status = styled('div', { display: 'flex', alignItems: 'center', gap: '$2', fontSize: '$sm' })
const StatusText = styled('span', { width: 48 })

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

interface CredentialCardProps {
  credential: Credential
  onEdit: () => void
}

export function CredentialCard({ credential, onEdit }: CredentialCardProps) {
  const { credential_uuid: uuid, description, provider, service_type: serviceType, active } = credential
  const [confirming, setConfirming] = useState(false)
  const toast = useToast()
  const { mutate, isLoading } = useSetCredentialActive(uuid)

  const setActive = (next: boolean) =>
    mutate(next, {
      onSuccess: () => toast(`Credencial ${next ? 'ativada' : 'inativada'}.`),
      onError: (error) => {
        const { status, message } = parseApiError(error)
        if (status !== 401) toast(message, 'error')
      },
      onSettled: () => setConfirming(false),
    })

  return (
    <Card active={active}>
      <Details>
        <div>
          <dt>Nome</dt>
          <dd>
            <span>{description}</span>
          </dd>
        </div>
        <div>
          <dt>Fornecedor</dt>
          <dd>
            {provider.logo ? (
              <Logo src={provider.logo} alt="" />
            ) : (
              <Initials aria-hidden>{initials(provider.name)}</Initials>
            )}
            <span>{provider.name}</span>
          </dd>
        </div>
        <div>
          <dt>Serviço</dt>
          <dd>
            <ServiceIcon type={serviceType} />
          </dd>
        </div>
      </Details>
      <Actions>
        <IconButton aria-label={`Editar ${description}`} onClick={onEdit}>
          <PencilSimpleIcon size={22} />
        </IconButton>
        <Status>
          <Switch
            aria-label={`Credencial ${description} ativa`}
            checked={active}
            busy={isLoading}
            onChange={(next) => (next ? setActive(true) : setConfirming(true))}
          />
          <StatusText aria-hidden>{active ? 'Ativo' : 'Inativo'}</StatusText>
        </Status>
      </Actions>
      <ConfirmDialog
        open={confirming}
        title={`Inativar "${description}"?`}
        description="As integrações que usam esta credencial deixarão de funcionar até ela ser ativada de novo."
        confirmLabel="Inativar"
        loading={isLoading}
        onConfirm={() => setActive(false)}
        onCancel={() => setConfirming(false)}
      />
    </Card>
  )
}
