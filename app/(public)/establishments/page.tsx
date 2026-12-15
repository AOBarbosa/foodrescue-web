import type { Metadata } from 'next'

import { EstablishmentList } from '@/components/establishment/EstablishmentList'
import { PageHeader } from '@/components/ui/PageHeader'
import { instance } from '@/instances'

export const metadata: Metadata = { title: 'Estabelecimentos' }

export default function EstablishmentsPage() {
  return (
    <>
      <PageHeader
        title="Estabelecimentos"
        subtitle={`${instance.offerer.examples} que fazem parte do ${instance.name}.`}
      />
      <EstablishmentList />
    </>
  )
}
