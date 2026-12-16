import type { ApiSubError } from '@/types/api'

import { AppError, type AppErrorCode } from './errors'

/**
 * User-facing (pt-BR) copy for backend errors. The backend's own messages are
 * in English and meant for developers, so they are only a last resort.
 */
const MESSAGES_BY_CODE: Record<AppErrorCode, string> = {
  VALIDATION_ERROR: 'Alguns campos estão inválidos. Revise e tente novamente.',
  INVALID_PAYLOAD: 'Os dados enviados são inválidos. Revise e tente novamente.',
  CONSTRAINT_VIOLATION:
    'Alguns campos estão inválidos. Revise e tente novamente.',
  ENTITY_NOT_FOUND: 'Não encontramos o que você procurava.',
  DUPLICATE_ENTITY: 'Já existe um cadastro com esses dados.',
  BUSINESS_RULE_VIOLATION: 'A operação não é permitida.',
  OPTIMISTIC_LOCK_CONFLICT:
    'Este registro foi alterado em outro lugar. Recarregue a página e tente novamente.',
  ACCESS_DENIED: 'Você não tem permissão para realizar esta ação.',
  UNAUTHORIZED: 'Sua sessão expirou. Entre novamente.',
  INTERNAL_ERROR: 'Ocorreu um erro no servidor. Tente novamente em instantes.',
  NETWORK_ERROR:
    'Não foi possível conectar ao servidor. Verifique sua conexão.',
  UNKNOWN: 'Algo deu errado. Tente novamente.',
}

/** Backend sub-error codes (business validators and bean validation). */
const MESSAGES_BY_SUB_ERROR_CODE: Record<string, string> = {
  CNPJ_ALREADY_EXISTS: 'Este CNPJ já está cadastrado.',
  EMAIL_ALREADY_EXISTS: 'Este e-mail já está cadastrado.',
  INVALID_CNPJ_FORMAT: 'CNPJ inválido.',
  QUANTITY_NOT_POSITIVE: 'A quantidade deve ser maior que zero.',
  UNIT_PRICE_NOT_POSITIVE: 'O preço deve ser maior que zero.',
  SOLD_AT_NULL: 'Informe a data e a hora da venda.',
  SOLD_AT_IN_FUTURE: 'A venda não pode estar no futuro.',
  OFFER_WITHOUT_RESOURCE: 'Informe o item da oferta.',
  ORIGINAL_PRICE_NOT_POSITIVE: 'O preço deve ser maior que zero.',
  INVALID_CPF: 'CPF inválido.',
  CPF_ALREADY_EXISTS: 'Este CPF já está cadastrado.',
  INVALID_CATEGORY: 'Categoria não aceita.',
  INVALID_BUSINESS_HOURS: 'O fechamento deve ser depois da abertura.',
  RESCUE_QUOTA_EXCEEDED: 'Você atingiu o limite diário de reservas.',
  PRESCRIPTION_REQUIRED:
    'Este medicamento é de tarja vermelha: informe o número da receita.',
  ACTIVE_INGREDIENT_ALREADY_RESERVED:
    'Você já tem uma reserva aberta com este princípio ativo. Retire-a antes de reservar outra.',
  OUTSIDE_BUSINESS_HOURS:
    'Reservas só podem ser feitas durante o horário de funcionamento.',
  TOO_CLOSE_TO_CLOSING:
    'Está muito perto do fechamento para retirar hoje. Tente amanhã.',
  BUNCH_SIZE_REQUIRED: 'Flores de corte só são reservadas em maços completos.',
  DISCOUNTED_PRICE_NOT_POSITIVE: 'O preço da oferta deve ser maior que zero.',
  DISCOUNTED_PRICE_ABOVE_ORIGINAL:
    'O preço da oferta não pode passar do preço original do produto.',
  OFFER_WITHOUT_QUANTITY: 'A quantidade ofertada deve ser maior que zero.',
  OFFER_WITHOUT_DEADLINE: 'Informe até quando a oferta aceita pedidos.',
  OFFER_DEADLINE_IN_THE_PAST: 'O prazo da oferta precisa estar no futuro.',
  NotBlank: 'Campo obrigatório.',
  NotNull: 'Campo obrigatório.',
  Email: 'E-mail inválido.',
  Positive: 'Deve ser maior que zero.',
}

export function describeError(error: unknown): string {
  if (error instanceof AppError) return MESSAGES_BY_CODE[error.code]
  return MESSAGES_BY_CODE.UNKNOWN
}

/** Whether a sub-error code has pt-BR copy (otherwise only the backend's English message exists). */
export function hasSubErrorMessage(code: string): boolean {
  return code in MESSAGES_BY_SUB_ERROR_CODE
}

export function describeSubError(subError: ApiSubError): string {
  return (
    (subError.code && MESSAGES_BY_SUB_ERROR_CODE[subError.code]) ||
    subError.message
  )
}
