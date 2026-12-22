import { type ReactNode, useId } from 'react'
import { styled } from '@/styles/stitches.config'

const Wrapper = styled('div', { display: 'flex', flexDirection: 'column', gap: '$1', minWidth: 0 })
const LabelRow = styled('div', { display: 'flex', gap: '$1', fontSize: '$xs', fontWeight: 700 })
const Required = styled('span', { color: '$required' })
const Message = styled('p', {
  fontSize: '$sm',
  color: '$textMuted',
  variants: { tone: { error: { color: '$danger' } } },
})

export interface FieldProps {
  label: string
  required?: boolean
  hint?: string | null
  error?: string
}

interface ControlProps {
  id: string
  'aria-invalid': boolean
  'aria-required': boolean
  'aria-describedby': string | undefined
}

/** Rótulo, ajuda e erro ligados ao controle por id. */
export function Field({
  label,
  required = false,
  hint,
  error,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')

  return (
    <Wrapper>
      <LabelRow>
        <label htmlFor={id} id={`${id}-label`}>
          {label}
        </label>
        {required && <Required aria-hidden>Obrigatório</Required>}
      </LabelRow>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-required': required,
        'aria-describedby': describedBy || undefined,
      })}
      {hint && <Message id={`${id}-hint`}>{hint}</Message>}
      {error && (
        <Message id={`${id}-error`} tone="error">
          {error}
        </Message>
      )}
    </Wrapper>
  )
}
