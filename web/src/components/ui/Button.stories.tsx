import preview from '../../../.storybook/preview'
import { Button } from './Button'

const meta = preview.meta({ title: 'UI/Button', component: Button, args: { children: 'Salvar' } })

export const Primary = meta.story()
export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Cancelar' } })
export const Danger = meta.story({ args: { variant: 'danger', children: 'Inativar' } })
export const Ghost = meta.story({ args: { variant: 'ghost', children: 'Próximo' } })
export const Loading = meta.story({ args: { loading: true } })
export const Disabled = meta.story({ args: { disabled: true } })
