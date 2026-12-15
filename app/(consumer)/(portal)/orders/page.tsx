import type { Metadata } from 'next'

import { ReservationList } from '@/components/reservation/ReservationList'
import { PageHeader } from '@/components/ui/PageHeader'

export const metadata: Metadata = { title: 'Minhas reservas' }

export default function ReservationsPage() {
  return (
    <>
      <PageHeader
        title="Minhas reservas"
        subtitle="Acompanhe os pedidos que você reservou nas ofertas ativas."
      />
      <ReservationList />
    </>
  )
}
