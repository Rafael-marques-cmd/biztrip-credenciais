import { Switch as RadixSwitch } from 'radix-ui'
import { focusRing, styled } from '@/styles/stitches.config'

const Root = styled(RadixSwitch.Root, {
  position: 'relative',
  flexShrink: 0,
  width: 44,
  height: 24,
  padding: 0,
  border: '2px solid $control',
  borderRadius: '$full',
  background: '$surface',
  cursor: 'pointer',
  // Alvo de toque de 44 px sem mudar o desenho.
  '&::after': { content: '""', position: 'absolute', inset: '-12px -2px' },
  '&:focus-visible': focusRing,
  '&[data-state="checked"]': { borderColor: '$primary600', background: '$primary100' },
  '&[aria-disabled="true"]': { cursor: 'progress', opacity: 0.6 },
})
const Thumb = styled(RadixSwitch.Thumb, {
  display: 'block',
  width: 14,
  height: 14,
  marginLeft: 3,
  borderRadius: '$full',
  background: '$control',
  transition: 'transform 120ms',
  '&[data-state="checked"]': { transform: 'translateX(20px)', background: '$primary600' },
})

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Em andamento: ignora cliques, mas mantém o foco do teclado (um botão `disabled` o perderia). */
  busy?: boolean
  'aria-label': string
}

export function Switch({ checked, onChange, busy = false, ...props }: SwitchProps) {
  return (
    <Root
      {...props}
      checked={checked}
      onCheckedChange={(next) => !busy && onChange(next)}
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
    >
      <Thumb />
    </Root>
  )
}
