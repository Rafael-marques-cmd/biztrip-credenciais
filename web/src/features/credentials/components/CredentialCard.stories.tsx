import preview from '../../../../.storybook/preview'
import { credential } from '@/test/fixtures'
import { CredentialCard } from './CredentialCard'

const meta = preview.meta({
  title: 'Credenciais/CredentialCard',
  component: CredentialCard,
  args: { credential, onEdit: () => {} },
  render: (args) => (
    <ul style={{ padding: 0, listStyle: 'none' }}>
      <CredentialCard {...args} />
    </ul>
  ),
})

export const Active = meta.story()
export const Inactive = meta.story({ args: { credential: { ...credential, active: false } } })
export const LongName = meta.story({
  args: { credential: { ...credential, description: 'Conta corporativa '.repeat(8) } },
})
