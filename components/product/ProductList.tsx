'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AddIcon from '@mui/icons-material/Add'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import {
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
import { useProducts } from '@/hooks/useProducts'
import { instance } from '@/instances'
import { instanceUi } from '@/instances/ui'
import { formatCurrency, formatDate } from '@/lib/format'
import type { ProductDTO } from '@/types/product'

import { ProductThumbnail } from './ProductThumbnail'

/**
 * Soonest deadline first (what needs attention), undated products last. The
 * deadline is the instance's: the expiration date of a food item, the end of
 * a flower's vase life.
 */
function byDeadline(a: ProductDTO, b: ProductDTO): number {
  const deadlineA = instanceUi.deadlineOf(a)
  const deadlineB = instanceUi.deadlineOf(b)
  if (deadlineA === deadlineB) return a.name.localeCompare(b.name, 'pt-BR')
  if (!deadlineA) return 1
  if (!deadlineB) return -1
  return deadlineA.localeCompare(deadlineB)
}

export function ProductList() {
  const router = useRouter()
  const { data, isPending, error, refetch } = useProducts()
  const products = useMemo(() => [...(data ?? [])].sort(byDeadline), [data])

  return (
    <QueryStateView
      isPending={isPending}
      error={error}
      onRetry={() => void refetch()}
    >
      {products.length === 0 ? (
        <EmptyState
          icon={<Inventory2OutlinedIcon fontSize="inherit" />}
          title="Nenhum produto cadastrado"
          description={instance.resource.emptyDescription}
          action={
            <LinkButton
              href="/dashboard/products/new"
              variant="contained"
              startIcon={<AddIcon />}
            >
              Cadastrar primeiro produto
            </LinkButton>
          }
        />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table sx={{ minWidth: 720 }} aria-label="Produtos">
            <TableHead>
              <TableRow>
                <TableCell>Produto</TableCell>
                <TableCell>Categoria</TableCell>
                <TableCell align="right">Preço</TableCell>
                <TableCell align="right">Estoque</TableCell>
                <TableCell>{instance.resource.deadlineLabel}</TableCell>
                <TableCell>Situação</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow
                  key={product.id}
                  hover
                  onClick={() =>
                    router.push(`/dashboard/products/${product.id}`)
                  }
                  sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
                >
                  <TableCell>
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ alignItems: 'center' }}
                    >
                      <ProductThumbnail
                        name={product.name}
                        photoUrl={product.photoUrl}
                      />
                      <Typography
                        component={Link}
                        href={`/dashboard/products/${product.id}`}
                        onClick={(event) => event.stopPropagation()}
                        sx={{
                          fontWeight: 500,
                          color: 'inherit',
                          textDecoration: 'none',
                        }}
                      >
                        {product.name}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell align="right">
                    {formatCurrency(product.currentPrice)}
                  </TableCell>
                  <TableCell align="right">{product.stockQuantity}</TableCell>
                  <TableCell>
                    {instanceUi.deadlineOf(product)
                      ? formatDate(instanceUi.deadlineOf(product)!)
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <instanceUi.ResourceStatusChip resource={product} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </QueryStateView>
  )
}
