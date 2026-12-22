import preview from '../../../.storybook/preview'
import { Button } from './Button'
import { type ToastTone, useToast } from './toastContext'

function ToastDemo({ message, tone }: { message: string; tone: ToastTone }) {
  const toast = useToast()
  return <Button onClick={() => toast(message, tone)}>Mostrar aviso</Button>
}

const meta = preview.meta({
  title: 'UI/Toast',
  component: ToastDemo,
  args: { message: 'Credencial criada.', tone: 'success' },
})

export const Success = meta.story()
export const Failure = meta.story({ args: { message: 'O servidor falhou ao processar o pedido.', tone: 'error' } })
