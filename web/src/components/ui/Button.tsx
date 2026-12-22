import type { ComponentProps, ReactNode } from 'react'
import { focusRing, keyframes, styled } from '@/styles/stitches.config'

const spin = keyframes({ to: { transform: 'rotate(360deg)' } })

const Spinner = styled('span', {
  width: 16,
  height: 16,
  borderRadius: '$full',
  border: '2px solid currentColor',
  borderTopColor: 'transparent',
  animation: `${spin} 700ms linear infinite`,
})

const Root = styled('button', {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '$2',
  minHeight: 40,
  padding: '0 $4',
  border: 0,
  borderRadius: '$md',
  fontSize: '$sm',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: 'background 120ms',
  '&:focus-visible': focusRing,
  '&:disabled': { cursor: 'not-allowed', opacity: 0.6 },
  '@mobile': { minHeight: 44 },
  variants: {
    variant: {
      primary: {
        background: '$primary600',
        color: '$surface',
        '&:hover:not(:disabled)': { background: '$primary700' },
      },
      secondary: { background: '$bgPage', color: '$text', '&:hover:not(:disabled)': { background: '$border' } },
      danger: { background: '$danger', color: '$surface', '&:hover:not(:disabled)': { filter: 'brightness(0.9)' } },
      ghost: {
        background: 'transparent',
        color: '$primary600',
        '&:hover:not(:disabled)': { background: '$primary100' },
      },
    },
    iconOnly: { true: { width: 40, padding: 0, '@mobile': { width: 44 } } },
  },
  defaultVariants: { variant: 'primary' },
})

interface ButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  loading?: boolean
}

export function Button({ children, loading = false, disabled, type = 'button', ...props }: ButtonProps) {
  return (
    <Root type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading && <Spinner aria-hidden />}
      {children}
    </Root>
  )
}

interface IconButtonProps extends Omit<ButtonProps, 'loading'> {
  'aria-label': string
}

export function IconButton({ variant = 'ghost', type = 'button', ...props }: IconButtonProps) {
  return <Root type={type} variant={variant} iconOnly {...props} />
}
