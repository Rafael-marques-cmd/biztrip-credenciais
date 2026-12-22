import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { styled } from '@/styles/stitches.config'

const DEBOUNCE = 400

const Box = styled('label', {
  display: 'flex',
  alignItems: 'center',
  gap: '$2',
  width: 255,
  height: 44,
  padding: '0 $3',
  border: '1px solid $border',
  borderRadius: '$md',
  background: '$surface',
  color: '$textMuted',
  '&:focus-within': { outline: '2px solid $colors$primary600', outlineOffset: -1 },
  '& svg': { flexShrink: 0 },
  '@tablet': { flex: '1 1 200px', width: 'auto' },
})
const Input = styled('input', {
  width: '100%',
  minWidth: 0,
  border: 0,
  outline: 'none',
  background: 'transparent',
  fontSize: '$sm',
  color: '$text',
  '&::placeholder': { color: '$textMuted', opacity: 1 },
  '@mobile': { fontSize: '$md' },
})

interface FilterFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
}

/** Campo de busca com espera. `value` vem da URL; mudanças externas (voltar, limpar) atualizam o texto. */
export function FilterField({ label, value, onChange }: FilterFieldProps) {
  const [text, setText] = useState(value)
  const applied = useRef(value)
  const emit = useEffectEvent(onChange)

  useEffect(() => {
    if (value === applied.current) return
    applied.current = value
    setText(value)
  }, [value])

  useEffect(() => {
    const next = text.trim()
    if (next === applied.current) return
    const timer = setTimeout(() => {
      applied.current = next
      emit(next)
    }, DEBOUNCE)
    return () => clearTimeout(timer)
  }, [text])

  return (
    <Box>
      <MagnifyingGlassIcon size={18} aria-hidden />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        maxLength={255}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </Box>
  )
}
