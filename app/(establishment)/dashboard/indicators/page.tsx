import type { Metadata } from 'next'

import { IndicatorsDashboard } from '@/components/indicators/IndicatorsDashboard'
import { PageHeader } from '@/components/ui/PageHeader'
import { instance } from '@/instances'

export const metadata: Metadata = {
  title: 'Indicadores de desperdício e economia',
}

export default function IndicatorsPage() {
  return (
    <>
      <PageHeader
        title="Indicadores de desperdício e economia"
        subtitle={instance.indicators.pageSubtitle}
      />
      <IndicatorsDashboard />
    </>
  )
}
