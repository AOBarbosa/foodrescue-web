import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

import {
  describeError,
  describeSubError,
  hasSubErrorMessage,
} from '@/lib/api/errorMessages'
import { AppError } from '@/lib/api/errors'
import type { ApiSubError } from '@/types/api'

/**
 * Maps a failed request back onto the form: each backend sub-error whose
 * `field` is one of the form's fields becomes that field's error. Returns the
 * message for a form-level alert when something could not be placed on a
 * field (the translated sub-errors themselves when there are any, otherwise
 * the generic copy), or `null` when every error landed on a field.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[]
): string | null {
  if (!(error instanceof AppError) || error.subErrors.length === 0) {
    return describeError(error)
  }

  const unmapped: ApiSubError[] = []
  let focused = false
  for (const subError of error.subErrors) {
    const field = fields.find((name) => name === subError.field)
    if (!field) {
      unmapped.push(subError)
      continue
    }
    setError(
      field,
      { type: 'server', message: describeSubError(subError) },
      {
        shouldFocus: !focused,
      }
    )
    focused = true
  }

  if (unmapped.length === 0) return null
  // A business rule about something that is not a form field (e.g. a rescue
  // rule on the offer: business hours) is worth more than the generic copy,
  // as long as it was translated; the backend's English message is not.
  const translated = unmapped
    .filter((subError) => subError.code && hasSubErrorMessage(subError.code))
    .map(describeSubError)
  return translated.length > 0 ? translated.join(' ') : describeError(error)
}
