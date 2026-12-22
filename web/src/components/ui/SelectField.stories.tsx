import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { SelectField } from './SelectField'

const options = [
  { value: 'wooba', label: 'Wooba' },
  { value: 'trend', label: 'Trend' },
  { value: 'antigo', label: 'Antigo (inativo)', disabled: true },
]

const meta = preview.meta({
  title: 'UI/SelectField',
  component: SelectField,
  args: { label: 'Fornecedor', required: true, value: '', onChange: () => {}, options },
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return <SelectField {...args} value={value} onChange={setValue} />
  },
})

export const Empty = meta.story()
export const Selected = meta.story({ args: { value: 'wooba' } })
export const WithError = meta.story({ args: { error: 'Selecione o fornecedor.' } })
export const Disabled = meta.story({ args: { disabled: true, placeholder: 'Carregando…' } })
