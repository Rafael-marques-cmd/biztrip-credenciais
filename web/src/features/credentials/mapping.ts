import type { Parameter } from '@/features/providers/api'

export interface FormValues {
  description: string
  service_type: string
  values: Record<string, string>
}
export interface StoredValue {
  uuid: string
  value: string | null
  parameter: Parameter
}

export const toCreatePayload = (form: FormValues, parameters: Parameter[]) => ({
  description: form.description.trim(),
  service_type: form.service_type,
  parameters: parameters.map((p) => ({
    credential_parameter_uuid: p.uuid,
    value: form.values[p.uuid]?.trim() || null,
  })),
})

export const editableValues = (form: FormValues, stored: StoredValue[]) =>
  stored.filter(({ parameter: p }) => p.input_type !== 'password' || !!form.values[p.uuid]?.trim())

export const toUpdatePayload = (form: FormValues, stored: StoredValue[]) => ({
  description: form.description.trim(),
  service_type: form.service_type,
  credentials: editableValues(form, stored).map(({ uuid, parameter: p }) => ({
    uuid,
    value: form.values[p.uuid]?.trim() || null,
  })),
})

export const hasChanges = (form: FormValues, initial: FormValues, stored: StoredValue[]) =>
  JSON.stringify(toUpdatePayload(form, stored)) !== JSON.stringify(toUpdatePayload(initial, stored))

export function toFormPath(
  key: string,
  sentParameterUuids: string[],
): 'description' | 'service_type' | `values.${string}` | null {
  if (key === 'description' || key === 'service_type') return key
  const index = /^(?:parameters|credentials)\.(\d+)\./.exec(key)?.[1]
  const uuid = index === undefined ? undefined : sentParameterUuids[Number(index)]
  return uuid ? `values.${uuid}` : null
}
