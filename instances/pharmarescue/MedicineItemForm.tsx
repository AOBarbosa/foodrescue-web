'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import { Controller, useForm, useWatch } from 'react-hook-form'

import { useCreateProduct, useProducts } from '@/hooks/useProducts'
import { applyServerErrors } from '@/lib/forms/applyServerErrors'

import { STRIPE_HINTS, STRIPE_LABELS } from './labels'
import { pharmarescueMeta } from './meta'
import {
  createMedicineItemSchema,
  currentYearMonth,
  MEDICINE_ITEM_FORM_FIELDS,
  type MedicineItemFormValues,
  toCreateMedicineItemRequest,
} from './schema'
import { type Stripe, STRIPES } from './types'

const EMPTY: MedicineItemFormValues = {
  name: '',
  category: '',
  originalPrice: '',
  photoUrl: '',
  activeIngredient: '',
  batchNumber: '',
  batchExpiry: '',
  stripe: '',
}

/** PharmaRescue's resource form (hot spot 1): mirrors RegisterMedicineItemDTO. */
export function MedicineItemForm() {
  const router = useRouter()
  const createProduct = useCreateProduct()
  const { data: products } = useProducts()
  const [formError, setFormError] = useState<string | null>(null)
  const { control, handleSubmit, setError } = useForm<MedicineItemFormValues>({
    resolver: zodResolver(createMedicineItemSchema),
    defaultValues: EMPTY,
  })
  const stripe = useWatch({ control, name: 'stripe' })

  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          ...(products ?? []).map((p) => p.category),
          ...pharmarescueMeta.resource.suggestedCategories,
        ])
      ).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [products]
  )

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const medicine = await createProduct.mutateAsync(
        toCreateMedicineItemRequest(values)
      )
      router.push(`/dashboard/products/${medicine.id}?created=1`)
    } catch (error) {
      setFormError(
        applyServerErrors(error, setError, MEDICINE_ITEM_FORM_FIELDS)
      )
    }
  })

  return (
    <Stack component="form" noValidate onSubmit={onSubmit} spacing={3}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        }}
      >
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Nome"
              placeholder="Ex.: Dipirona 500 mg, 20 comprimidos"
              required
              autoFocus
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              sx={{ gridColumn: { sm: '1 / -1' } }}
            />
          )}
        />
        <Controller
          name="activeIngredient"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Princípio ativo"
              placeholder="Ex.: dipirona"
              required
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ??
                'Cada cliente reserva um medicamento por princípio ativo de cada vez.'
              }
            />
          )}
        />
        <Controller
          name="stripe"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              select
              label="Tarja"
              required
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ??
                (stripe ? STRIPE_HINTS[stripe as Stripe] : '')
              }
            >
              {STRIPES.map((value) => (
                <MenuItem key={value} value={value}>
                  {STRIPE_LABELS[value]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="batchNumber"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Lote"
              placeholder="Ex.: L2391"
              required
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />
        <Controller
          name="batchExpiry"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              type="month"
              label="Validade do lote"
              required
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ??
                'Mês e ano impressos na caixa. Sai da prateleira 30 dias antes do fim do mês.'
              }
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: currentYearMonth() },
              }}
            />
          )}
        />
        <Controller
          name="category"
          control={control}
          render={({ field, fieldState }) => (
            <Autocomplete
              freeSolo
              options={categories}
              inputValue={field.value}
              onInputChange={(_, value) => field.onChange(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  inputRef={field.ref}
                  onBlur={field.onBlur}
                  label="Categoria"
                  required
                  error={!!fieldState.error}
                  helperText={
                    fieldState.error?.message ??
                    'Escolha uma sugestão ou digite uma nova.'
                  }
                />
              )}
            />
          )}
        />
        <Controller
          name="originalPrice"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Preço original"
              required
              placeholder="0,00"
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">R$</InputAdornment>
                  ),
                },
                htmlInput: { inputMode: 'decimal' },
              }}
            />
          )}
        />
        <Controller
          name="photoUrl"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              type="url"
              label="URL da foto (opcional)"
              placeholder="https://"
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              sx={{ gridColumn: { sm: '1 / -1' } }}
            />
          )}
        />
      </Box>
      {formError && <Alert severity="error">{formError}</Alert>}
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        <Button
          onClick={() => router.back()}
          disabled={createProduct.isPending}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="contained"
          loading={createProduct.isPending}
        >
          Cadastrar
        </Button>
      </Stack>
    </Stack>
  )
}
