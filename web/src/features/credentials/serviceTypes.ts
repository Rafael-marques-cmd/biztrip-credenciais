import type { ServiceType } from '@/features/providers/api'

const labels: Record<ServiceType, string> = { flight: 'Aéreo', hotel: 'Hotel', car: 'Carro', bus: 'Ônibus' }

export const serviceTypeLabel = (type: string) => labels[type as ServiceType] ?? type
