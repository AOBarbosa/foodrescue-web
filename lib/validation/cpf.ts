import { onlyDigits } from './cnpj'

function checkDigit(digits: string, length: number): number {
  let sum = 0
  for (let i = 0; i < length; i++) {
    sum += Number(digits[i]) * (length + 1 - i)
  }
  const remainder = sum % 11
  return remainder < 2 ? 0 : 11 - remainder
}

/**
 * Same rule as the backend's `BeneficiaryBusinessValidator`: 11 digits (mask
 * ignored), not all equal, and both modulo-11 check digits matching.
 */
export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value)
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false
  return (
    Number(cpf[9]) === checkDigit(cpf, 9) &&
    Number(cpf[10]) === checkDigit(cpf, 10)
  )
}

/** Progressive `000.000.000-00` mask, usable while the user types. */
export function formatCpf(value: string): string {
  const d = onlyDigits(value).slice(0, 11)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
}
