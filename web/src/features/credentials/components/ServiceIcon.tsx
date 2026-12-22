import { AirplaneIcon, BedIcon, BusIcon, CarIcon, type Icon, SuitcaseIcon } from '@phosphor-icons/react'
import { Tooltip } from '@/components/ui/Tooltip'
import { focusRing, styled } from '@/styles/stitches.config'
import { serviceTypeLabel } from '../serviceTypes'

const icons: Record<string, Icon> = { flight: AirplaneIcon, hotel: BedIcon, car: CarIcon, bus: BusIcon }

const Box = styled('span', {
  display: 'inline-flex',
  borderRadius: '$md',
  '&:focus-visible': focusRing,
})

export function ServiceIcon({ type }: { type: string }) {
  const Glyph = icons[type] ?? SuitcaseIcon
  const label = serviceTypeLabel(type)

  return (
    <Tooltip label={label}>
      <Box role="img" aria-label={label} tabIndex={0}>
        <Glyph size={24} />
      </Box>
    </Tooltip>
  )
}
