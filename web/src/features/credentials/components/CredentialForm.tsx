import { type FormEventHandler, type ReactNode, useEffect, useRef } from 'react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ModalBody, ModalFooter } from '@/components/ui/modalLayout'
import { SelectField } from '@/components/ui/SelectField'
import { TextField } from '@/components/ui/TextField'
import type { Parameter } from '@/features/providers/api'
import { styled } from '@/styles/stitches.config'
import type { FormValues } from '../mapping'
import { serviceTypeLabel } from '../serviceTypes'
import { DynamicFields } from './DynamicFields'

const Form = styled('form', { display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0 })

interface CredentialFormProps {
  form: UseFormReturn<FormValues>
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
  submitLabel: string
  submitDisabled?: boolean
  generalError: string | null
  providerField: ReactNode
  serviceTypes: string[]
  parameters: Parameter[]
  /** Substitui os campos dinâmicos enquanto carregam ou quando falham. */
  parametersFallback?: ReactNode
}

export function CredentialForm({
  form,
  onSubmit,
  onCancel,
  submitLabel,
  submitDisabled,
  generalError,
  providerField,
  serviceTypes,
  parameters,
  parametersFallback,
}: CredentialFormProps) {
  const { errors, isSubmitting } = form.formState
  const alertRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (generalError) alertRef.current?.focus()
  }, [generalError])

  return (
    <Form onSubmit={onSubmit} noValidate>
      <ModalBody>
        {generalError && <Alert ref={alertRef}>{generalError}</Alert>}
        {providerField}
        <TextField
          label="Nome da credencial"
          required
          maxLength={255}
          autoComplete="off"
          error={errors.description?.message}
          {...form.register('description')}
        />
        <Controller
          control={form.control}
          name="service_type"
          render={({ field }) => (
            <SelectField
              label="Tipo de serviço"
              required
              options={serviceTypes.map((type) => ({ value: type, label: serviceTypeLabel(type) }))}
              disabled={serviceTypes.length === 0}
              error={errors.service_type?.message}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
            />
          )}
        />
        {parametersFallback ?? <DynamicFields parameters={parameters} register={form.register} errors={errors} />}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" loading={isSubmitting} disabled={submitDisabled}>
          {submitLabel}
        </Button>
      </ModalFooter>
    </Form>
  )
}
