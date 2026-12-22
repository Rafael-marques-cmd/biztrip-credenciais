import { XIcon } from '@phosphor-icons/react'
import { AlertDialog, Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { keyframes, styled } from '@/styles/stitches.config'
import { Button, IconButton } from './Button'
import { useReturnFocus } from './useReturnFocus'

const fadeIn = keyframes({ from: { opacity: 0 } })
const overlay = {
  position: 'fixed',
  inset: 0,
  zIndex: '$overlay',
  background: 'rgba(17, 24, 39, 0.5)',
  animation: `${fadeIn} 120ms`,
} as const
const panel = {
  position: 'fixed',
  top: '50%',
  left: '50%',
  zIndex: '$overlay',
  transform: 'translate(-50%, -50%)',
  borderRadius: '$md',
  background: '$surface',
  boxShadow: '$overlay',
  '&:focus': { outline: 'none' },
} as const

const Overlay = styled(Dialog.Overlay, overlay)
const Content = styled(Dialog.Content, panel, {
  display: 'flex',
  flexDirection: 'column',
  width: 'min(622px, calc(100vw - 32px))',
  height: 'min(680px, calc(100dvh - 32px))',
  '@mobile': { inset: 0, width: '100%', height: '100dvh', transform: 'none', borderRadius: 0 },
})
const Header = styled('header', {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexShrink: 0,
  height: 80,
  padding: '0 $5',
  borderBottom: '1px solid $border',
})
const Title = styled(Dialog.Title, { fontSize: '$lg', fontWeight: 700 })

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, onClose, children }: ModalProps) {
  const returnFocus = useReturnFocus()

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Overlay />
        {/* Clique fora não fecha: evita perder o que já foi digitado. */}
        <Content {...returnFocus} aria-describedby={undefined} onInteractOutside={(event) => event.preventDefault()}>
          <Header>
            <Title>{title}</Title>
            <Dialog.Close asChild>
              <IconButton variant="secondary" aria-label="Fechar">
                <XIcon size={20} />
              </IconButton>
            </Dialog.Close>
          </Header>
          {children}
        </Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const AlertOverlay = styled(AlertDialog.Overlay, overlay)
const AlertContent = styled(AlertDialog.Content, panel, {
  width: 'min(440px, calc(100vw - 32px))',
  padding: '$6',
})
const AlertTitle = styled(AlertDialog.Title, { fontSize: '$lg', fontWeight: 700, overflowWrap: 'anywhere' })
const AlertText = styled(AlertDialog.Description, { marginTop: '$2', color: '$textMuted' })
const AlertActions = styled('div', { display: 'flex', justifyContent: 'flex-end', gap: '$3', marginTop: '$6' })

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const returnFocus = useReturnFocus()

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && !loading && onCancel()}>
      <AlertDialog.Portal>
        <AlertOverlay />
        <AlertContent {...returnFocus}>
          <AlertTitle>{title}</AlertTitle>
          <AlertText>{description}</AlertText>
          <AlertActions>
            <AlertDialog.Cancel asChild>
              <Button variant="secondary" disabled={loading}>
                Cancelar
              </Button>
            </AlertDialog.Cancel>
            <Button variant="danger" loading={loading} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </AlertActions>
        </AlertContent>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
