import preview from '../../../.storybook/preview'
import { Pagination } from './Pagination'

const meta = preview.meta({
  title: 'UI/Pagination',
  component: Pagination,
  args: { page: 1, lastPage: 3, total: 25, unit: ['credencial', 'credenciais'], onChange: () => {} },
})

export const First = meta.story()
export const Middle = meta.story({ args: { page: 2 } })
export const Single = meta.story({ args: { lastPage: 1, total: 1 } })
