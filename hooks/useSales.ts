import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { offerKeys } from '@/hooks/useOffers'
import { productKeys } from '@/hooks/useProducts'
import { wasteRiskKeys } from '@/hooks/useWasteRisk'
import { listSales, registerSale } from '@/lib/api/sales'
import type { RegisterSaleRequest, SalePeriod } from '@/types/sale'

export const saleKeys = {
  all: ['sales'] as const,
  history: (resourceId: number, period: SalePeriod) =>
    [...saleKeys.all, 'history', resourceId, period] as const,
}

export function useSaleHistory(resourceId: number, period: SalePeriod) {
  return useQuery({
    queryKey: saleKeys.history(resourceId, period),
    queryFn: () => listSales({ resourceId, ...period }),
  })
}

/**
 * Registering a sale deducts the sold quantity from the product's stock, so
 * the cached product (detail and list) and its waste risk are refetched along
 * with the history. A sale that empties the stock also closes the product's
 * offers on the backend (UC08), hence the offers.
 */
export function useRegisterSale(resourceId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: RegisterSaleRequest) => registerSale(request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: saleKeys.all })
      void queryClient.invalidateQueries({
        queryKey: productKeys.detail(resourceId),
      })
      void queryClient.invalidateQueries({ queryKey: productKeys.list() })
      void queryClient.invalidateQueries({ queryKey: wasteRiskKeys.all })
      void queryClient.invalidateQueries({ queryKey: offerKeys.list() })
    },
  })
}
