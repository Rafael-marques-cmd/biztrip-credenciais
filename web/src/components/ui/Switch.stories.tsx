import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { Switch } from './Switch'

const meta = preview.meta({
  title: 'UI/Switch',
  component: Switch,
  args: { checked: true, onChange: () => {}, 'aria-label': 'Credencial ativa' },
  render: function Render(args) {
    const [checked, setChecked] = useState(args.checked)
    return <Switch {...args} checked={checked} onChange={setChecked} />
  },
})

export const On = meta.story()
export const Off = meta.story({ args: { checked: false } })
export const Busy = meta.story({ args: { busy: true } })
