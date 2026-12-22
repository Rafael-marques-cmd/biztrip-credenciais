import { Tooltip as RadixTooltip } from 'radix-ui'
import type { ReactNode } from 'react'
import { styled } from '@/styles/stitches.config'

const Content = styled(RadixTooltip.Content, {
  zIndex: '$popover',
  padding: '$1 $2',
  borderRadius: '$md',
  background: '$text',
  color: '$surface',
  fontSize: '$sm',
})

/** `children` precisa ser um único elemento que aceite foco e ref. */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <Content sideOffset={6}>{label}</Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  )
}
