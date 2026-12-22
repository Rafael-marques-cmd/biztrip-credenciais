import preview from '../../../.storybook/preview'
import { TextField } from './TextField'

const meta = preview.meta({ title: 'UI/TextField', component: TextField, args: { label: 'Nome da credencial' } })

export const Default = meta.story()
export const Required = meta.story({ args: { required: true } })
export const WithHint = meta.story({ args: { hint: 'Como ela aparece na lista' } })
export const WithError = meta.story({ args: { required: true, error: 'Informe o nome da credencial.' } })
export const Password = meta.story({ args: { label: 'Secret', type: 'password', defaultValue: 'segredo' } })
export const ReadOnly = meta.story({ args: { label: 'Fornecedor', value: 'Wooba', readOnly: true } })
