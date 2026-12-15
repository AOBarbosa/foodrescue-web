'use client'

import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Alert, Box } from '@mui/material'

import { DemandForecastCard } from '@/components/forecast/DemandForecastCard'
import { ProductOfferCard } from '@/components/offer/ProductOfferCard'
import { DiscountRecommendationCard } from '@/components/recommendation/DiscountRecommendationCard'
import { RecommendationChainCard } from '@/components/recommendation/RecommendationChainCard'
import { RegisterSaleForm } from '@/components/sale/RegisterSaleForm'
import { SaleHistory } from '@/components/sale/SaleHistory'
import { LinkButton } from '@/components/ui/LinkButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { QueryStateView } from '@/components/ui/QueryStateView'
import { WasteRiskCard } from '@/components/wasteRisk/WasteRiskCard'
import { useProduct } from '@/hooks/useProducts'
import { AppError } from '@/lib/api/errors'

import { InventoryUpdateForm } from './InventoryUpdateForm'
import { ProductSummaryCard } from './ProductSummaryCard'

type ProductDetailsProps = {
  resourceId: number
  /** Just came from the create form. */
  created?: boolean
}

const backButton = (
  <LinkButton href="/dashboard/products" startIcon={<ArrowBackIcon />}>
    Voltar para produtos
  </LinkButton>
)

export function ProductDetails({
  resourceId,
  created = false,
}: ProductDetailsProps) {
  const { data: product, isPending, error, refetch } = useProduct(resourceId)

  // Another establishment's product is also a 404, on purpose (backend).
  if (error instanceof AppError && error.status === 404) {
    return (
      <>
        <PageHeader title="Produto não encontrado" actions={backButton} />
        <Alert severity="warning">
          Este produto não existe ou não pertence ao seu estabelecimento.
        </Alert>
      </>
    )
  }

  return (
    <>
      <PageHeader title={product?.name ?? 'Produto'} actions={backButton} />
      <QueryStateView
        isPending={isPending}
        error={error}
        onRetry={() => void refetch()}
      >
        {product && (
          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' },
            }}
          >
            {created && (
              <Alert severity="success" sx={{ gridColumn: '1 / -1' }}>
                Produto cadastrado. Informe agora o estoque e a validade para
                acompanhá-lo.
              </Alert>
            )}
            <ProductSummaryCard product={product} />
            <InventoryUpdateForm key={product.id} product={product} />
            <Box sx={{ gridColumn: '1 / -1' }}>
              <RegisterSaleForm product={product} />
            </Box>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <SaleHistory resourceId={product.id} />
            </Box>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <DemandForecastCard resourceId={product.id} />
            </Box>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <WasteRiskCard resourceId={product.id} />
            </Box>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <DiscountRecommendationCard resourceId={product.id} />
            </Box>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <RecommendationChainCard resourceId={product.id} />
            </Box>
            <Box sx={{ gridColumn: '1 / -1' }}>
              <ProductOfferCard product={product} />
            </Box>
          </Box>
        )}
      </QueryStateView>
    </>
  )
}
