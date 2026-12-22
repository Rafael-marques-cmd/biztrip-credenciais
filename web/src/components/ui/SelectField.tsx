import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { Select } from 'radix-ui'
import type { Ref } from 'react'
import { styled } from '@/styles/stitches.config'
import { controlStyles } from './controlStyles'
import { Field, type FieldProps } from './Field'

const Trigger = styled(Select.Trigger, controlStyles, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '$2',
  textAlign: 'left',
  cursor: 'pointer',
  '&[data-placeholder]': { color: '$textMuted' },
})
const Content = styled(Select.Content, {
  zIndex: '$popover',
  width: 'var(--radix-select-trigger-width)',
  maxHeight: 'min(320px, var(--radix-select-content-available-height))',
  padding: '$1',
  border: '1px solid $border',
  borderRadius: '$md',
  background: '$surface',
  boxShadow: '$overlay',
})
const Item = styled(Select.Item, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  minHeight: 44,
  padding: '0 $3',
  borderRadius: '$md',
  cursor: 'pointer',
  outline: 'none',
  '&[data-highlighted]': { background: '$primary100' },
  '&[data-disabled]': { color: '$textMuted', cursor: 'not-allowed' },
})

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectFieldProps extends FieldProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
}

export function SelectField({
  label,
  required,
  hint,
  error,
  value,
  onChange,
  onBlur,
  options,
  placeholder = 'Selecione',
  disabled,
  ref,
}: SelectFieldProps) {
  return (
    <Field label={label} required={required} hint={hint} error={error}>
      {(control) => (
        // O select nativo oculto do Radix emite '' ao trocar as opções; isso não é escolha do usuário.
        <Select.Root value={value} onValueChange={(next) => next && onChange(next)} disabled={disabled}>
          <Trigger {...control} ref={ref} onBlur={onBlur}>
            <Select.Value placeholder={placeholder} />
            <Select.Icon asChild>
              <CaretDownIcon size={18} />
            </Select.Icon>
          </Trigger>
          <Select.Portal>
            <Content position="popper" sideOffset={4}>
              <Select.Viewport>
                {options.map((option) => (
                  <Item key={option.value} value={option.value} disabled={option.disabled}>
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator>
                      <CheckIcon size={18} />
                    </Select.ItemIndicator>
                  </Item>
                ))}
              </Select.Viewport>
            </Content>
          </Select.Portal>
        </Select.Root>
      )}
    </Field>
  )
}
