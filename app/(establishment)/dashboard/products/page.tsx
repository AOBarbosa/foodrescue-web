import type { Metadata } from 'next'
import AddIcon from '@mui/icons-material/Add'

import { ProductList } from '@/components/product/ProductList'
import { LinkButton } from '@/components/ui/LinkButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { instance } from '@/instances'

export const metadata: Metadata = { title: 'Produtos' }

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Produtos"
        subtitle={instance.resource.listSubtitle}
        actions={
          <LinkButton
            href="/dashboard/products/new"
            variant="contained"
            startIcon={<AddIcon />}
          >
            Novo produto
          </LinkButton>
        }
      />
      <ProductList />
    </>
  )
}
