'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'

import { useConfirmPickup } from '@/hooks/useReservations'
import { formatCurrency } from '@/lib/format'
import { applyServerErrors } from '@/lib/forms/applyServerErrors'
import { describePickupError } from '@/lib/reservation/describe'
import {
  CONFIRM_PICKUP_FORM_FIELDS,
  type ConfirmPickupFormValues,
  confirmPickupSchema,
  toConfirmPickupRequest,
} from '@/schemas/reservation'
import type { ReservationDTO } from '@/types/reservation'

type ConfirmPickupDialogProps = {
  reservation: ReservationDTO | null
  onClose: () => void
  onConfirmed: (reservation: ReservationDTO) => void
}

/**
 * The establishment types in the code the consumer shows at the counter. The
 * backend records the pickup as a sale at the reserved price.
 */
export function ConfirmPickupDialog({
  reservation,
  onClose,
  onConfirmed,
}: ConfirmPickupDialogProps) {
  const confirmPickup = useConfirmPickup()
  const [formError, setFormError] = useState<string | null>(null)
  const { control, handleSubmit, setError, reset } =
    useForm<ConfirmPickupFormValues>({
      resolver: zodResolver(confirmPickupSchema),
      defaultValues: { pickupCode: '' },
    })

  const handleClose = () => {
    if (confirmPickup.isPending) return
    reset()
    setFormError(null)
    onClose()
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!reservation) return
    setFormError(null)
    try {
      const confirmed = await confirmPickup.mutateAsync({
        id: reservation.id,
        request: toConfirmPickupRequest(values),
      })
      reset()
      onConfirmed(confirmed)
    } catch (error) {
      const pickupError = describePickupError(error)
      if (pickupError) {
        setError('pickupCode', { type: 'server', message: pickupError })
        return
      }
      setFormError(
        applyServerErrors(error, setError, CONFIRM_PICKUP_FORM_FIELDS)
      )
    }
  })

  return (
    <Dialog
      open={reservation !== null}
      onClose={handleClose}
      aria-labelledby="confirm-pickup-title"
      fullWidth
      maxWidth="xs"
    >
      <form noValidate onSubmit={onSubmit}>
        <DialogTitle id="confirm-pickup-title">Confirmar retirada</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            {reservation && (
              <DialogContentText>
                Pedido #{reservation.id}: {reservation.quantity} ×{' '}
                {reservation.resourceName} (
                {formatCurrency(reservation.totalPrice)}). Peça ao cliente o
                código de retirada.
              </DialogContentText>
            )}
            <Controller
              name="pickupCode"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Código de retirada"
                  autoFocus
                  autoComplete="off"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  slotProps={{
                    htmlInput: {
                      style: { textTransform: 'uppercase' },
                      spellCheck: false,
                    },
                  }}
                />
              )}
            />
            {formError && <Alert severity="error">{formError}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={confirmPickup.isPending}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={confirmPickup.isPending}
          >
            Confirmar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
