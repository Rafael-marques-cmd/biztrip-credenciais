import preview from '../../../.storybook/preview'
import { Button } from './Button'
import { EmptyState } from './EmptyState'

const meta = preview.meta({
  title: 'UI/EmptyState',
  component: EmptyState,
  args: { title: 'Nenhuma credencial cadastrada' },
})

export const Default = meta.story()
export const WithAction = meta.story({
  args: { description: 'Cadastre a primeira para conectar um fornecedor.', action: <Button>Nova credencial</Button> },
})
