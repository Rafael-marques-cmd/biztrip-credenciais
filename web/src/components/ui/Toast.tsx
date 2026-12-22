import { CheckCircleIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import { Toast } from 'radix-ui'
import { type ReactNode, useCallback, useRef, useState } from 'react'
import { styled } from '@/styles/stitches.config'
import { IconButton } from './Button'
import { type ShowToast, ToastContext, type ToastTone } from './toastContext'

const Viewport = styled(Toast.Viewport, {
  position: 'fixed',
  top: '$5',
  right: '$5',
  zIndex: '$toast',
  display: 'flex',
  flexDirection: 'column',
  gap: '$2',
  width: 'min(380px, calc(100vw - 40px))',
  margin: 0,
  padding: 0,
  listStyle: 'none',
})
const Root = styled(Toast.Root, {
  display: 'flex',
  alignItems: 'center',
  gap: '$3',
  padding: '$2 $2 $2 $4',
  borderRadius: '$md',
  borderLeft: '4px solid',
  background: '$surface',
  boxShadow: '$overlay',
  '& > svg': { flexShrink: 0 },
  variants: {
    tone: {
      success: { borderColor: '$success', '& > svg': { color: '$success' } },
      error: { borderColor: '$danger', '& > svg': { color: '$danger' } },
    },
  },
})
const Message = styled(Toast.Description, { flex: 1, fontSize: '$sm' })

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)

  // Mensagem repetida substitui a anterior: vários 401 simultâneos viram um aviso só.
  const show = useCallback<ShowToast>((message, tone = 'success') => {
    const id = nextId.current++
    setToasts((current) => [...current.filter((toast) => toast.message !== message), { id, message, tone }])
  }, [])

  return (
    <ToastContext value={show}>
      <Toast.Provider label="Notificação" swipeDirection="right">
        {children}
        {toasts.map(({ id, message, tone }) => (
          <Root
            key={id}
            tone={tone}
            onOpenChange={(open) => !open && setToasts((current) => current.filter((toast) => toast.id !== id))}
          >
            {tone === 'success' ? (
              <CheckCircleIcon size={20} weight="fill" />
            ) : (
              <WarningCircleIcon size={20} weight="fill" />
            )}
            <Message>{message}</Message>
            <Toast.Close asChild>
              <IconButton aria-label="Fechar aviso">
                <XIcon size={16} />
              </IconButton>
            </Toast.Close>
          </Root>
        ))}
        <Viewport label="Notificações ({hotkey})" />
      </Toast.Provider>
    </ToastContext>
  )
}
