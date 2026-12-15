import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { offerKeys } from '@/hooks/useOffers'
import { productKeys } from '@/hooks/useProducts'
import {
  listPendingRecommendations,
  listProductRecommendations,
  listRecommendationChain,
  recommendDiscount,
  respondToRecommendation,
} from '@/lib/api/discountRecommendations'
import type { RespondToRecommendationRequest } from '@/types/discountRecommendation'

export const discountRecommendationKeys = {
  all: ['discount-recommendations'] as const,
  pending: () => [...discountRecommendationKeys.all, 'pending'] as const,
  product: (resourceId: number) =>
    [...discountRecommendationKeys.all, 'product', resourceId] as const,
  chain: (resourceId: number) =>
    [...discountRecommendationKeys.all, 'chain', resourceId] as const,
}

/** UC10: today's chain of recommendations for a product, oldest first. */
export function useRecommendationChain(resourceId: number) {
  return useQuery({
    queryKey: discountRecommendationKeys.chain(resourceId),
    queryFn: () => listRecommendationChain(resourceId),
  })
}

export function useProductRecommendations(resourceId: number) {
  return useQuery({
    queryKey: discountRecommendationKeys.product(resourceId),
    queryFn: () => listProductRecommendations(resourceId),
  })
}

export function usePendingRecommendations() {
  return useQuery({
    queryKey: discountRecommendationKeys.pending(),
    queryFn: listPendingRecommendations,
  })
}

/** The new recommendation shows up both on the product and on the panel. */
export function useRecommendDiscount(resourceId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => recommendDiscount(resourceId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: discountRecommendationKeys.all,
      })
    },
  })
}

/**
 * Accepting or adjusting updates the product's current price on the backend,
 * so the cached product (detail and list) is refetched along with the
 * recommendations. Refusing changes no price, but the answered recommendation
 * still leaves the pending list. Accepting also publishes an offer with the
 * new price (UC08), replacing the product's previous one, so the offers are
 * refetched too.
 */
export function useRespondToRecommendation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number
      request: RespondToRecommendationRequest
    }) => respondToRecommendation(id, request),
    onSuccess: (recommendation) => {
      void queryClient.invalidateQueries({
        queryKey: discountRecommendationKeys.all,
      })
      void queryClient.invalidateQueries({
        queryKey: productKeys.detail(recommendation.resourceId),
      })
      void queryClient.invalidateQueries({ queryKey: productKeys.list() })
      void queryClient.invalidateQueries({ queryKey: offerKeys.list() })
    },
  })
}
