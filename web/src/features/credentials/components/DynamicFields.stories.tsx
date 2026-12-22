import { useForm } from 'react-hook-form'
import preview from '../../../../.storybook/preview'
import type { FormValues } from '../mapping'
import { DynamicFields } from './DynamicFields'

const messages: Record<string, string> = {
  text: 'API Key é obrigatório.',
  password: 'Secret é obrigatório.',
  email: 'Informe um e-mail válido.',
  url: 'Informe uma URL válida (http ou https).',
  number: 'Informe um número válido.',
}

function Demo({ title, inputType, invalid = false }: { title: string; inputType: string; invalid?: boolean }) {
  const { register } = useForm<FormValues>()
  return (
    <DynamicFields
      parameters={[
        { uuid: 'p', title, description: 'Descrição vinda do banco', input_type: inputType, required: true },
      ]}
      register={register}
      errors={invalid ? { values: { p: { type: 'demo', message: messages[inputType] } } } : {}}
    />
  )
}

const meta = preview.meta({
  title: 'Credenciais/DynamicFields',
  component: Demo,
  args: { title: 'API Key', inputType: 'text' },
})

export const Text = meta.story()
export const TextError = meta.story({ args: { invalid: true } })
export const Password = meta.story({ args: { title: 'Secret', inputType: 'password' } })
export const PasswordError = meta.story({ args: { title: 'Secret', inputType: 'password', invalid: true } })
export const Email = meta.story({ args: { title: 'E-mail de contato', inputType: 'email' } })
export const EmailError = meta.story({ args: { title: 'E-mail de contato', inputType: 'email', invalid: true } })
export const Url = meta.story({ args: { title: 'URL de callback', inputType: 'url' } })
export const UrlError = meta.story({ args: { title: 'URL de callback', inputType: 'url', invalid: true } })
export const NumberField = meta.story({ args: { title: 'Código da agência', inputType: 'number' } })
export const NumberError = meta.story({ args: { title: 'Código da agência', inputType: 'number', invalid: true } })
