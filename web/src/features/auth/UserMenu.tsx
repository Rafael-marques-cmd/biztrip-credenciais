import { SignOutIcon, UserCircleIcon } from '@phosphor-icons/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DropdownMenu } from 'radix-ui'
import { useNavigate } from 'react-router'
import { IconButton } from '@/components/ui/Button'
import { session } from '@/lib/session'
import { styled } from '@/styles/stitches.config'
import { logout } from './api'

const Content = styled(DropdownMenu.Content, {
  zIndex: '$popover',
  minWidth: 160,
  padding: '$1',
  border: '1px solid $border',
  borderRadius: '$md',
  background: '$surface',
  boxShadow: '$overlay',
})
const Item = styled(DropdownMenu.Item, {
  display: 'flex',
  alignItems: 'center',
  gap: '$2',
  minHeight: 44,
  padding: '0 $3',
  borderRadius: '$md',
  cursor: 'pointer',
  outline: 'none',
  '&[data-highlighted]': { background: '$primary100' },
})

export function UserMenu() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { mutate, isLoading } = useMutation({
    mutationFn: logout,
    // Sai do aplicativo mesmo se a API falhar; o token expira sozinho.
    onSettled: () => {
      session.clear()
      void navigate('/login', { replace: true })
      queryClient.clear()
    },
  })

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton aria-label="Menu do usuário" disabled={isLoading}>
          <UserCircleIcon size={28} />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <Content align="end" sideOffset={4}>
          <Item onSelect={() => mutate()}>
            <SignOutIcon size={18} /> Sair
          </Item>
        </Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
