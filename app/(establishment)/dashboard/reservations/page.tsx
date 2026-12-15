import type { Metadata } from 'next'

import { ReceivedReservationList } from '@/components/reservation/ReceivedReservationList'
import { PageHeader } from '@/components/ui/PageHeader'

export const metadata: Metadata = { title: 'Reservas recebidas' }

export default function ReceivedReservationsPage() {
  return (
    <>
      <PageHeader
        title="Reservas recebidas"
        subtitle="Os pedidos que os consumidores reservaram nas suas ofertas. Na retirada, peça o código ao cliente e confirme: a retirada é registrada como venda pelo preço reservado."
      />
      <ReceivedReservationList />
    </>
  )
}
