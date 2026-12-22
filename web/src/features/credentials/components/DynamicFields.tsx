import type { ComponentProps } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { TextField } from '@/components/ui/TextField'
import type { Parameter } from '@/features/providers/api'
import type { FormValues } from '../mapping'

/** Um `input_type` desconhecido cai em texto simples. */
const inputProps: Record<string, ComponentProps<'input'>> = {
  password: { type: 'password', autoComplete: 'new-password' },
  email: { type: 'email', inputMode: 'email' },
  url: { type: 'url', inputMode: 'url' },
  // type="number" descartaria texto inválido antes de o Yup poder avisar.
  number: { type: 'text', inputMode: 'decimal' },
}

interface DynamicFieldsProps {
  parameters: Parameter[]
  register: UseFormRegister<FormValues>
  errors: FieldErrors<FormValues>
}

export function DynamicFields({ parameters, register, errors }: DynamicFieldsProps) {
  return parameters.map(({ uuid, title, description, input_type: inputType, required }) => (
    <TextField
      key={uuid}
      label={title}
      hint={description}
      required={required}
      error={errors.values?.[uuid]?.message}
      autoComplete="off"
      {...inputProps[inputType]}
      {...register(`values.${uuid}`)}
    />
  ))
}
