import { PlusCircleIcon } from '@phosphor-icons/react'
import { useEffect, useEffectEvent, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { Skeleton } from '@/components/ui/Skeleton'
import { UserMenu } from '@/features/auth/UserMenu'
import { parseApiError } from '@/lib/apiError'
import { SLOW_SERVER_MESSAGE, useSlowNotice } from '@/lib/useSlowNotice'
import { styled } from '@/styles/stitches.config'
import { useCredentials } from './api'
import { CreateCredentialModal } from './components/CreateCredentialModal'
import { CredentialCard } from './components/CredentialCard'
import { EditCredentialModal } from './components/EditCredentialModal'
import { FilterField } from './components/FilterField'
import { useCredentialFilters } from './useCredentialFilters'

const Page = styled('div', { display: 'flex', flexDirection: 'column', minHeight: '100%' })
const Header = styled('header', {
  position: 'sticky',
  top: 0,
  zIndex: '$bar',
  display: 'flex',
  alignItems: 'center',
  gap: '$3',
  minHeight: 73,
  padding: '$3 54px',
  background: '$surface',
  '@tablet': { position: 'static', flexWrap: 'wrap', padding: '$3 $5' },
})
const Title = styled('h1', { marginRight: 'auto', fontSize: '$lg', fontWeight: 700 })
const Tools = styled('div', {
  display: 'flex',
  gap: '$3',
  '@tablet': { order: 1, flexWrap: 'wrap', width: '100%' },
  '@mobile': { '& > *': { flex: '1 1 100%' } },
})
const Main = styled('main', { flex: 1, padding: '$6 54px', '@tablet': { padding: '$5' } })
const List = styled('ul', {
  display: 'flex',
  flexDirection: 'column',
  gap: '$5',
  padding: 0,
  listStyle: 'none',
  transition: 'opacity 120ms',
  '&[aria-busy="true"]': { opacity: 0.6 },
})
const Footer = styled('footer', {
  position: 'sticky',
  bottom: 0,
  zIndex: '$bar',
  display: 'flex',
  alignItems: 'center',
  minHeight: 66,
  padding: '0 54px',
  background: '$surface',
  borderTop: '1px solid $border',
  '@tablet': { padding: '0 $3' },
})
const Notice = styled('p', { color: '$textMuted', textAlign: 'center' })

type OpenModal = { type: 'create' } | { type: 'edit'; uuid: string } | null

export function CredentialsPage() {
  const { filters, setPage, setFilter, clear } = useCredentialFilters()
  const [modal, setModal] = useState<OpenModal>(null)
  const { data, error, isError, isInitialLoading, isPreviousData, isFetching, refetch } = useCredentials(filters)
  const slow = useSlowNotice(isInitialLoading)

  const lastPage = data && !isPreviousData ? data.meta.last_page : null
  const goToLastPage = useEffectEvent((page: number) => setPage(page, { replace: true }))
  useEffect(() => {
    if (lastPage !== null && filters.page > lastPage) goToLastPage(lastPage)
  }, [lastPage, filters.page])

  const changePage = (page: number) => {
    setPage(page)
    window.scrollTo({ top: 0 })
  }

  const createButton = (
    <Button onClick={() => setModal({ type: 'create' })}>
      <PlusCircleIcon size={20} /> Nova credencial
    </Button>
  )

  const renderContent = () => {
    if (isError) {
      return (
        <EmptyState
          alert
          title="Não foi possível carregar as credenciais"
          description={parseApiError(error).message}
          action={
            <Button onClick={() => void refetch()} loading={isFetching}>
              Tentar novamente
            </Button>
          }
        />
      )
    }
    if (!data) {
      return (
        <>
          <List as="div" role="status" aria-label="Carregando credenciais">
            {[1, 2, 3, 4].map((key) => (
              <Skeleton key={key} css={{ height: 80 }} />
            ))}
          </List>
          {slow && <Notice css={{ marginTop: '$5' }}>{SLOW_SERVER_MESSAGE}</Notice>}
        </>
      )
    }
    if (data.meta.total === 0) {
      return filters.name || filters.provider ? (
        <EmptyState
          title="Nenhum resultado"
          description="Nenhuma credencial corresponde aos filtros."
          action={
            <Button variant="ghost" onClick={clear}>
              Limpar filtros
            </Button>
          }
        />
      ) : (
        <EmptyState
          title="Nenhuma credencial cadastrada"
          description="Cadastre a primeira para conectar um fornecedor."
          action={createButton}
        />
      )
    }
    return (
      <List aria-busy={isPreviousData} aria-label="Credenciais">
        {data.data.map((credential) => (
          <CredentialCard
            key={credential.credential_uuid}
            credential={credential}
            onEdit={() => setModal({ type: 'edit', uuid: credential.credential_uuid })}
          />
        ))}
      </List>
    )
  }

  return (
    <Page>
      <Header>
        <Title>Credenciais</Title>
        <Tools>
          <FilterField label="Buscar por nome" value={filters.name} onChange={(value) => setFilter('name', value)} />
          <FilterField
            label="Filtrar por fornecedor"
            value={filters.provider}
            onChange={(value) => setFilter('provider', value)}
          />
          {createButton}
        </Tools>
        <UserMenu />
      </Header>
      <Main>{renderContent()}</Main>
      {data && !isError && data.meta.total > 0 && (
        <Footer>
          <Pagination
            page={data.meta.current_page}
            lastPage={data.meta.last_page}
            total={data.meta.total}
            unit={['credencial', 'credenciais']}
            onChange={changePage}
          />
        </Footer>
      )}
      {modal?.type === 'create' && <CreateCredentialModal onClose={() => setModal(null)} />}
      {modal?.type === 'edit' && <EditCredentialModal uuid={modal.uuid} onClose={() => setModal(null)} />}
    </Page>
  )
}
