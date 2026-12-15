'use client'

import { useMemo, useState } from 'react'
import InventoryOutlinedIcon from '@mui/icons-material/InventoryOutlined'
import {
  Alert,
  Button,
  Chip,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'

import { EmptyState } from '@/components/ui/EmptyState'
import { QueryStateView } from '@/components/ui/QueryStateView'
import { useReceivedReservations } from '@/hooks/useReservations'
import { formatCurrency, formatDateTime } from '@/lib/format'
import {
  RESERVATION_STATUS_COLORS,
  RESERVATION_STATUS_LABELS,
} from '@/lib/reservation/describe'
import type { ReservationDTO } from '@/types/reservation'

import { ConfirmPickupDialog } from './ConfirmPickupDialog'

/**
 * Reservations made on the establishment's offers. The ones waiting for
 * pickup can be confirmed with the code the consumer shows at the counter.
 */
export function ReceivedReservationList() {
  const [waitingOnly, setWaitingOnly] = useState(true)
  const [confirming, setConfirming] = useState<ReservationDTO | null>(null)
  const [confirmed, setConfirmed] = useState<ReservationDTO | null>(null)
  const { data, isPending, error, refetch } = useReceivedReservations()
  const reservations = useMemo(
    () =>
      waitingOnly
        ? (data ?? []).filter((r) => r.status === 'RESERVED')
        : (data ?? []),
    [data, waitingOnly]
  )

  return (
    <Stack spacing={2}>
      <FormControlLabel
        control={
          <Switch
            checked={waitingOnly}
            onChange={(event) => setWaitingOnly(event.target.checked)}
          />
        }
        label="Só as que aguardam retirada"
      />
      {confirmed && (
        <Alert severity="success" onClose={() => setConfirmed(null)}>
          Retirada do pedido #{confirmed.id} confirmada e registrada como venda.
        </Alert>
      )}
      <QueryStateView
        isPending={isPending}
        error={error}
        onRetry={() => void refetch()}
      >
        {reservations.length === 0 ? (
          <EmptyState
            icon={<InventoryOutlinedIcon fontSize="inherit" />}
            title={
              waitingOnly
                ? 'Nenhuma reserva aguardando retirada'
                : 'Nenhuma reserva recebida ainda'
            }
            description="As reservas que os consumidores fizerem nas suas ofertas aparecem aqui."
          />
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table sx={{ minWidth: 760 }} aria-label="Reservas recebidas">
              <TableHead>
                <TableRow>
                  <TableCell>Pedido</TableCell>
                  <TableCell>Produto</TableCell>
                  <TableCell align="right">Quantidade</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Situação</TableCell>
                  <TableCell>Prazo de retirada</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reservations.map((reservation) => (
                  <TableRow
                    key={reservation.id}
                    sx={{ '&:last-child td': { border: 0 } }}
                  >
                    <TableCell>#{reservation.id}</TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 500 }}>
                        {reservation.resourceName}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{reservation.quantity}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(reservation.totalPrice)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={RESERVATION_STATUS_LABELS[reservation.status]}
                        color={RESERVATION_STATUS_COLORS[reservation.status]}
                      />
                    </TableCell>
                    <TableCell>
                      {reservation.status === 'RESCUED' && reservation.rescuedAt
                        ? `Retirado em ${formatDateTime(reservation.rescuedAt)}`
                        : reservation.pickupDeadline
                          ? formatDateTime(reservation.pickupDeadline)
                          : '—'}
                    </TableCell>
                    <TableCell align="right">
                      {reservation.status === 'RESERVED' && (
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setConfirmed(null)
                            setConfirming(reservation)
                          }}
                        >
                          Confirmar retirada
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </QueryStateView>
      <ConfirmPickupDialog
        reservation={confirming}
        onClose={() => setConfirming(null)}
        onConfirmed={(reservation) => {
          setConfirming(null)
          setConfirmed(reservation)
        }}
      />
    </Stack>
  )
}
