import type { Metadata } from 'next'
import { Card, CardContent } from '@mui/material'

import { PageHeader } from '@/components/ui/PageHeader'
import { instance } from '@/instances'
import { instanceUi } from '@/instances/ui'

export const metadata: Metadata = { title: 'Novo produto' }

export default function NewProductPage() {
  return (
    <>
      <PageHeader
        title="Novo produto"
        subtitle={instance.resource.newSubtitle}
      />
      <Card sx={{ maxWidth: 720 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <instanceUi.ResourceForm />
        </CardContent>
      </Card>
    </>
  )
}
