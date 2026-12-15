import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { wasteRiskKeys } from '@/hooks/useWasteRisk'
import {
  getLatestDemandForecast,
  predictDemand,
} from '@/lib/api/demandForecasts'

export const demandForecastKeys = {
  all: ['demand-forecasts'] as const,
  latest: (resourceId: number) =>
    [...demandForecastKeys.all, 'latest', resourceId] as const,
}

/** `data` is `null` while the product has never been forecast. */
export function useLatestDemandForecast(resourceId: number) {
  return useQuery({
    queryKey: demandForecastKeys.latest(resourceId),
    queryFn: () => getLatestDemandForecast(resourceId),
  })
}

/** A new forecast is what the waste risk is assessed against. */
export function usePredictDemand(resourceId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => predictDemand(resourceId),
    onSuccess: (forecast) => {
      queryClient.setQueryData(demandForecastKeys.latest(resourceId), forecast)
      void queryClient.invalidateQueries({ queryKey: wasteRiskKeys.all })
    },
  })
}
