import type { ServiceType } from '@/features/providers/api'

const labels: Record<ServiceType, string> = { flight: 'Aéreo', hotel: 'Hotel', car: 'Carro', bus: 'Ônibus' }

/** Um tipo novo na API aparece com o próprio código até ganhar um rótulo. */
export const serviceTypeLabel = (type: string) => labels[type as ServiceType] ?? type
