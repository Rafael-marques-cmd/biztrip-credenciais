import { styled } from '@/styles/stitches.config'
import { Button } from './Button'

const Nav = styled('nav', {
  display: 'grid',
  gridTemplateColumns: '1fr auto 1fr',
  alignItems: 'center',
  gap: '$3',
  width: '100%',
  '& > :last-child': { justifySelf: 'end' },
  '& > :first-child': { justifySelf: 'start' },
})
const Current = styled('p', { display: 'flex', alignItems: 'center', gap: '$3', fontSize: '$sm', color: '$textMuted' })
const Page = styled('span', {
  display: 'grid',
  placeItems: 'center',
  minWidth: 36,
  height: 36,
  padding: '0 $2',
  borderRadius: '$md',
  background: '$primary100',
  color: '$primary700',
  fontWeight: 700,
  '@mobile': { display: 'none' },
})

interface PaginationProps {
  page: number
  lastPage: number
  total: number
  /** Singular e plural do que está sendo contado. */
  unit: [string, string]
  onChange: (page: number) => void
}

export function Pagination({ page, lastPage, total, unit, onChange }: PaginationProps) {
  return (
    <Nav aria-label="Paginação">
      <Button variant="ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </Button>
      <Current aria-live="polite">
        <Page aria-hidden>{page}</Page>
        <span>
          Página {page} de {lastPage} · {total} {total === 1 ? unit[0] : unit[1]}
        </span>
      </Current>
      <Button variant="ghost" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
        Próximo
      </Button>
    </Nav>
  )
}
