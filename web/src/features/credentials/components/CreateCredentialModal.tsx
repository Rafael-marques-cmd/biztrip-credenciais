import { yupResolver } from '@hookform/resolvers/yup'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { type Resolver, useForm } from 'react-hook-form'
import { Modal } from '@/components/ui/Modal'
import { SelectField } from '@/components/ui/SelectField'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/toastContext'
import { type Parameter, useProviderParameters, useProviders } from '@/features/providers/api'
import { useCreateCredential } from '../api'
import { applyApiErrors } from '../applyApiErrors'
import { type FormValues, toCreatePayload } from '../mapping'
import { buildSchema } from '../schema'
import { CredentialForm } from './CredentialForm'
import { RetryAlert } from './RetryAlert'

const NO_PARAMETERS: Parameter[] = []

export function CreateCredentialModal({ onClose }: { onClose: () => void }) {
  const [providerUuid, setProviderUuid] = useState('')
  const [providerError, setProviderError] = useState<string>()
  const [generalError, setGeneralError] = useState<string | null>(null)
  const providerRef = useRef<HTMLButtonElement>(null)

  const toast = useToast()
  const providers = useProviders()
  const definition = useProviderParameters(providerUuid)
  const create = useCreateCredential()

  const parameters = definition.data?.parameters ?? NO_PARAMETERS
  const schema = useMemo(() => buildSchema(parameters), [parameters])
  const form = useForm<FormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: { description: '', service_type: '', values: {} },
  })

  const serviceTypes = definition.data?.service_types
  const { setValue } = form
  useEffect(() => {
    if (serviceTypes?.length === 1) setValue('service_type', serviceTypes[0])
  }, [serviceTypes, setValue])

  const changeProvider = (uuid: string) => {
    setProviderUuid(uuid)
    setProviderError(undefined)
    setGeneralError(null)
    // Mantém o nome; tipo, valores e erros eram do fornecedor anterior.
    form.reset({ description: form.getValues('description'), service_type: '', values: {} })
  }

  const save = form.handleSubmit(async (values) => {
    setGeneralError(null)
    try {
      await create.mutateAsync({ providerUuid, payload: toCreatePayload(values, parameters) })
    } catch (error) {
      setGeneralError(
        applyApiErrors(
          form,
          error,
          parameters.map((parameter) => parameter.uuid),
        ),
      )
      return
    }
    toast('Credencial criada.')
    onClose()
  })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    if (providerUuid) return void save(event)
    event.preventDefault()
    setProviderError('Selecione o fornecedor.')
    void form.trigger('description')
    providerRef.current?.focus()
  }

  return (
    <Modal title="Nova credencial" onClose={() => !form.formState.isSubmitting && onClose()}>
      <CredentialForm
        form={form}
        onSubmit={submit}
        onCancel={onClose}
        submitLabel="Adicionar"
        submitDisabled={!!providerUuid && !definition.data}
        generalError={generalError}
        serviceTypes={serviceTypes ?? []}
        parameters={parameters}
        parametersFallback={
          definition.isInitialLoading ? (
            <Skeleton role="status" aria-label="Carregando campos do fornecedor" css={{ height: 180, flexShrink: 0 }} />
          ) : definition.isError && !definition.data ? (
            <RetryAlert error={definition.error} onRetry={() => void definition.refetch()} />
          ) : undefined
        }
        providerField={
          providers.isError && !providers.data ? (
            <RetryAlert error={providers.error} onRetry={() => void providers.refetch()} />
          ) : (
            <SelectField
              label="Fornecedor"
              required
              ref={providerRef}
              value={providerUuid}
              onChange={changeProvider}
              error={providerError}
              disabled={!providers.data}
              placeholder={providers.data ? 'Selecione' : 'Carregando…'}
              options={(providers.data ?? []).map(({ uuid, name, active }) => ({
                value: uuid,
                label: active ? name : `${name} (inativo)`,
                disabled: !active,
              }))}
            />
          )
        }
      />
    </Modal>
  )
}
