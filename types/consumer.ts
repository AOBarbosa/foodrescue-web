/**
 * The consumer is the framework's beneficiary: mirrors `BeneficiaryDTO` and
 * `BeneficiaryAuthResponse` (routes under `/beneficiaries`).
 */

/** `password` is always `null` on the way out: the backend never returns it. */
export type ConsumerDTO = {
  id: number
  name: string
  /** CPF, 11 digits without mask; unique. */
  document: string
  email: string
  password: null
}

export type RegisterConsumerRequest = {
  name: string
  document: string
  email: string
  password: string
}

export type ConsumerAuthResponse = {
  beneficiary: ConsumerDTO
  token: string
}
