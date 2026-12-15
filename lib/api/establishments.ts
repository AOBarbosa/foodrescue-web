import type { ApiResponse } from '@/types/api'
import type {
  EstablishmentAuthResponse,
  EstablishmentDTO,
  LoginRequest,
  RegisterEstablishmentRequest,
  UpdateEstablishmentRequest,
} from '@/types/establishment'

import { apiClient, unwrap } from './client'

/*
 * The establishment is the framework's offerer: routes under `/offerers`
 * (OffererController). Register, login and the public listing need no token.
 */

export async function registerEstablishment(
  request: RegisterEstablishmentRequest
): Promise<EstablishmentAuthResponse> {
  return unwrap(
    await apiClient.post<ApiResponse<EstablishmentAuthResponse>>(
      '/offerers',
      request
    )
  )
}

export async function loginEstablishment(
  request: LoginRequest
): Promise<EstablishmentAuthResponse> {
  return unwrap(
    await apiClient.post<ApiResponse<EstablishmentAuthResponse>>(
      '/offerers/login',
      request
    )
  )
}

export async function listEstablishments(): Promise<EstablishmentDTO[]> {
  return unwrap(
    await apiClient.get<ApiResponse<EstablishmentDTO[]>>('/offerers')
  )
}

export async function getEstablishment(id: number): Promise<EstablishmentDTO> {
  return unwrap(
    await apiClient.get<ApiResponse<EstablishmentDTO>>(`/offerers/${id}`)
  )
}

export async function updateEstablishment(
  id: number,
  request: UpdateEstablishmentRequest
): Promise<EstablishmentDTO> {
  return unwrap(
    await apiClient.put<ApiResponse<EstablishmentDTO>>(
      `/offerers/${id}`,
      request
    )
  )
}

/** Soft delete; the backend answers `204 No Content`. */
export async function deleteEstablishment(id: number): Promise<void> {
  await apiClient.delete(`/offerers/${id}`)
}
