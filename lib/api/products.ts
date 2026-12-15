import { instance } from '@/instances'
import type { ApiResponse } from '@/types/api'
import type {
  CreateProductRequest,
  ProductDTO,
  UpdateInventoryRequest,
  UpdateInventoryResponse,
} from '@/types/product'

import { apiClient, unwrap } from './client'

const RESOURCE_PATH = instance.resource.apiPath

/*
 * The instance's resource routes (`instance.resource.apiPath`: `/food-items`
 * in FoodRescue, `/flowers` in FloRescue), from the framework's
 * AbstractResourceController. Every product route requires the OFFERER role and only sees the
 * authenticated establishment's own products (someone else's → 404).
 */

export async function createProduct(
  request: CreateProductRequest
): Promise<ProductDTO> {
  return unwrap(
    await apiClient.post<ApiResponse<ProductDTO>>(RESOURCE_PATH, request)
  )
}

export async function listProducts(): Promise<ProductDTO[]> {
  return unwrap(await apiClient.get<ApiResponse<ProductDTO[]>>(RESOURCE_PATH))
}

export async function getProduct(id: number): Promise<ProductDTO> {
  return unwrap(
    await apiClient.get<ApiResponse<ProductDTO>>(`${RESOURCE_PATH}/${id}`)
  )
}

/**
 * Partial update: only the informed fields change. A past expiration date is
 * saved anyway and flagged through `expirationDateInPast`.
 */
export async function updateInventory(
  id: number,
  request: UpdateInventoryRequest
): Promise<UpdateInventoryResponse> {
  return unwrap(
    await apiClient.patch<ApiResponse<UpdateInventoryResponse>>(
      `${RESOURCE_PATH}/${id}/inventory`,
      request
    )
  )
}
