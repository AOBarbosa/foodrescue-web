import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ProductDetails } from '@/components/product/ProductDetails'

export const metadata: Metadata = { title: 'Produto' }

export default async function ProductPage({
  params,
  searchParams,
}: PageProps<'/dashboard/products/[id]'>) {
  const [{ id }, { created }] = await Promise.all([params, searchParams])
  const resourceId = Number(id)
  if (!Number.isInteger(resourceId) || resourceId <= 0) notFound()

  return <ProductDetails resourceId={resourceId} created={created === '1'} />
}
