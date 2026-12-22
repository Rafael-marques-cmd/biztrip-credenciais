import { keyframes, styled } from '@/styles/stitches.config'

const pulse = keyframes({ '50%': { opacity: 0.5 } })

export const Skeleton = styled('div', {
  width: '100%',
  borderRadius: '$md',
  background: '$border',
  animation: `${pulse} 1.4s ease-in-out infinite`,
})
