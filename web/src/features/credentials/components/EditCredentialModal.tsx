import { yupResolver } from '@hookform/resolvers/yup'
import { type FormEvent, useMemo, useRef, useState } from 'react'
import { type Resolver, useForm, useWatch } from 'react-hook-form'
import { Modal } from '@/components/ui/Modal'
import { ModalBody } from '@/components/ui/modalLayout'
import { Skeleton } from '@/components/ui/Skeleton'
import { TextField } from '@/components/ui/TextField'
import { useToast } from '@/components/ui/toastContext'
import { useProviderParameters } from '@/features/providers/api'
import { type Credential, useCredential, useUpdateCredential } from '../api'
import { applyApiErrors } from '../applyApiErrors'
import { editableValues, type FormValues, hasChanges, type StoredValue, toUpdatePayload } from '../mapping'
import { buildSchema } from '../schema'
import { CredentialForm } from './CredentialForm'
import { RetryAlert } from './RetryAlert'

/** Um segredo já gravado não volta da API: o campo começa vazio e em branco significa "manter". */
const toEditableParameter = ({ value, parameter }: StoredValue) =>
  parameter.input_type === 'password' && value !== null
    ? { ...parameter, required: false, description: 'Deixe em branco para manter o valor atual.' }
    : parameter

export function EditCredentialModal({ uuid, onClose }: { uuid: string; onClose: () => void }) {
  const { data, error, isError, refetch } = useCredential(uuid)
  const [saving, setSaving] = useState(false)

  return (
    <Modal title="Editar credencial" onClose={() => !saving && onClose()}>
      {data ? (
        <EditForm credential={data} onClose={onClose} onSavingChange={setSaving} />
      ) : (
        <ModalBody>
          {isError ? (
            <RetryAlert error={error} onRetry={() => void refetch()} />
          ) : (
            <Skeleton role="status" aria-label="Carregando credencial" css={{ height: 360 }} />
          )}
        </ModalBody>
      )}
    </Modal>
  )
}

interface EditFormProps {
  credential: Credential
  onClose: () => void
  onSavingChange: (saving: boolean) => void
}

function EditForm({ credential, onClose, onSavingChange }: EditFormProps) {
  const stored = credential.credential_values
  const [generalError, setGeneralError] = useState<string | null>(null)
  const toast = useToast()
  const update = useUpdateCredential(credential.credential_uuid)
  // `provider.service_type` traz só o tipo principal; a lista completa vem daqui.
  const definition = useProviderParameters(credential.provider.uuid)

  const parameters = useMemo(() => stored.map(toEditableParameter), [stored])
  const schema = useMemo(() => buildSchema(parameters), [parameters])
  // Retrato do registro como foi aberto; o formulário é desmontado ao fechar ou salvar.
  const [initialValues] = useState<FormValues>(() => ({
    description: credential.description,
    service_type: credential.service_type,
    values: Object.fromEntries(
      stored.map(({ value, parameter: p }) => [p.uuid, p.input_type === 'password' ? '' : (value ?? '')]),
    ),
  }))
  const form = useForm<FormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<FormValues>,
    defaultValues: initialValues,
  })
  const values = useWatch({ control: form.control }) as FormValues
  const dirty = hasChanges(values, initialValues, stored)

  const save = form.handleSubmit(async (values) => {
    setGeneralError(null)
    onSavingChange(true)
    try {
      await update.mutateAsync(toUpdatePayload(values, stored))
    } catch (error) {
      const sent = editableValues(values, stored).map(({ parameter }) => parameter.uuid)
      setGeneralError(applyApiErrors(form, error, sent))
      return
    } finally {
      onSavingChange(false)
    }
    toast('Credencial atualizada.')
    onClose()
  })

  // `formState.isSubmitting` só muda na próxima renderização; o ref bloqueia já no mesmo instante.
  const sending = useRef(false)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!dirty || sending.current) return
    sending.current = true
    void save(event).finally(() => {
      sending.current = false
    })
  }

  return (
    <CredentialForm
      form={form}
      onSubmit={submit}
      onCancel={onClose}
      submitLabel="Salvar"
      submitDisabled={!dirty}
      generalError={generalError}
      serviceTypes={definition.data?.service_types ?? [credential.service_type]}
      parameters={parameters}
      providerField={<TextField label="Fornecedor" value={credential.provider.name} readOnly />}
    />
  )
}
