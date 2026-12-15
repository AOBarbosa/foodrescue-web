'use client'

import { useState } from 'react'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import {
  Alert,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { EmptyState } from '@/components/ui/EmptyState'
import { LinkButton } from '@/components/ui/LinkButton'
import { QueryStateView } from '@/components/ui/QueryStateView'
import { useCancelReservation, useReservations } from '@/hooks/useReservations'
import { describeError } from '@/lib/api/errorMessages'
import { CONSUMER_HOME_PATH } from '@/lib/auth/constants'
import { formatCurrency, formatDateTime } from '@/lib/format'
import {
  describePickupError,
  RESERVATION_STATUS_COLORS,
  RESERVATION_STATUS_LABELS,
} from '@/lib/reservation/describe'
import type { ReservationDTO } from '@/types/reservation'

/** Pickup code and deadline while waiting; the pickup time once rescued. */
function PickupCell({ reservation }: { reservation: ReservationDTO }) {
  if (reservation.status === 'RESERVED') {
    return (
      <Stack spacing={0.5}>
        {reservation.pickupCode && (
          <Typography
            sx={{ fontFamily: 'var(--font-geist-mono), monospace' }}
            aria-label="Código de retirada"
          >
            <strong>{reservation.pickupCode}</strong>
          </Typography>
        )}
        {reservation.pickupDeadline && (
          <Typography variant="body2" color="text.secondary">
            Retire até {formatDateTime(reservation.pickupDeadline)}
          </Typography>
        )}
      </Stack>
    )
  }
  if (reservation.status === 'RESCUED' && reservation.rescuedAt) {
    return (
      <Typography variant="body2" color="text.secondary">
        Retirado em {formatDateTime(reservation.rescuedAt)}
      </Typography>
    )
  }
  return <>—</>
}

export function ReservationList() {
  const { data: reservations, isPending, error, refetch } = useReservations()
  const cancelReservation = useCancelReservation()
  const [cancelError, setCancelError] = useState<string | null>(null)

  const handleCancel = async (id: number) => {
    setCancelError(null)
    try {
      await cancelReservation.mutateAsync(id)
    } catch (err) {
      setCancelError(describePickupError(err) ?? describeError(err))
    }
  }

  return (
    <QueryStateView
      isPending={isPending}
      error={error}
      onRetry={() => void refetch()}
    >
      {reservations?.length === 0 ? (
        <EmptyState
          icon={<ReceiptLongOutlinedIcon fontSize="inherit" />}
          title="Você ainda não fez nenhuma reserva"
          description="Explore as ofertas ativas dos estabelecimentos e reserve produtos com desconto."
          action={
            <LinkButton href={CONSUMER_HOME_PATH} variant="contained">
              Ver ofertas disponíveis
            </LinkButton>
          }
        />
      ) : (
        <Stack spacing={2}>
          <Alert severity="info">
            Mostre o código de retirada no estabelecimento para receber o seu
            pedido.
          </Alert>
          {cancelError && <Alert severity="error">{cancelError}</Alert>}
          <TableContainer component={Paper} variant="outlined">
            <Table sx={{ minWidth: 760 }} aria-label="Minhas reservas">
              <TableHead>
                <TableRow>
                  <TableCell>Pedido</TableCell>
                  <TableCell>Produto</TableCell>
                  <TableCell align="right">Quantidade</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Situação</TableCell>
                  <TableCell>Retirada</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reservations?.map((reservation) => (
                  <TableRow
                    key={reservation.id}
                    sx={{ '&:last-child td': { border: 0 } }}
                  >
                    <TableCell>#{reservation.id}</TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 500 }}>
                        {reservation.resourceName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(reservation.unitPrice)} cada
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{reservation.quantity}</TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontWeight: 600 }}>
                        {formatCurrency(reservation.totalPrice)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={RESERVATION_STATUS_LABELS[reservation.status]}
                        color={RESERVATION_STATUS_COLORS[reservation.status]}
                      />
                    </TableCell>
                    <TableCell>
                      <PickupCell reservation={reservation} />
                    </TableCell>
                    <TableCell align="right">
                      {reservation.status === 'RESERVED' && (
                        <Button
                          size="small"
                          color="error"
                          onClick={() => void handleCancel(reservation.id)}
                          loading={
                            cancelReservation.isPending &&
                            cancelReservation.variables === reservation.id
                          }
                        >
                          Cancelar
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      )}
    </QueryStateView>
  )
}
