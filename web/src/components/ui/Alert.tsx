import type { ReactNode, Ref } from 'react'
import { styled } from '@/styles/stitches.config'

const Root = styled('div', {
  padding: '$3 $4',
  border: '1px solid $danger',
  borderRadius: '$md',
  background: '$dangerBg',
  color: '$danger',
  fontSize: '$sm',
  '&:focus': { outline: 'none' },
})

export function Alert({ children, ref }: { children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  return (
    <Root role="alert" tabIndex={-1} ref={ref}>
      {children}
    </Root>
  )
}
