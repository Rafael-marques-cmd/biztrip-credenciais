import { styled } from '@/styles/stitches.config'

export const ModalBody = styled('div', {
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: '$5',
  minHeight: 0,
  padding: '$5',
  overflowY: 'auto',
})
export const ModalFooter = styled('footer', {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '$3',
  flexShrink: 0,
  padding: '$4 $5',
  borderTop: '1px solid $border',
})
