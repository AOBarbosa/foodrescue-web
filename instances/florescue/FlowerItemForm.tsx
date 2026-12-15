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
import { toIsoDate } from '@/lib/format'
import { applyServerErrors } from '@/lib/forms/applyServerErrors'

import { FLOWER_TYPE_HINTS, FLOWER_TYPE_LABELS } from './labels'
import { florescueMeta } from './meta'
import {
  createFlowerItemSchema,
  FLOWER_ITEM_FORM_FIELDS,
  type FlowerItemFormValues,
  toCreateFlowerItemRequest,
} from './schema'
import { FLOWER_TYPES, type FlowerType } from './types'

const EMPTY: FlowerItemFormValues = {
  name: '',
  category: '',
  originalPrice: '',
  photoUrl: '',
  species: '',
  flowerType: '',
  harvestDate: '',
  vaseLifeDays: '',
}

/** FloRescue's resource form (hot spot 1): mirrors RegisterFlowerItemDTO. */
export function FlowerItemForm() {
  const router = useRouter()
  const createProduct = useCreateProduct()
  const { data: products } = useProducts()
  const [formError, setFormError] = useState<string | null>(null)
  const { control, handleSubmit, setError } = useForm<FlowerItemFormValues>({
    resolver: zodResolver(createFlowerItemSchema),
    defaultValues: EMPTY,
  })
  const flowerType = useWatch({ control, name: 'flowerType' })

  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          ...(products ?? []).map((p) => p.category),
          ...florescueMeta.resource.suggestedCategories,
        ])
      ).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [products]
  )

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const flower = await createProduct.mutateAsync(
        toCreateFlowerItemRequest(values)
      )
      router.push(`/dashboard/products/${flower.id}?created=1`)
    } catch (error) {
      setFormError(applyServerErrors(error, setError, FLOWER_ITEM_FORM_FIELDS))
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
              placeholder="Ex.: Rosas vermelhas"
              required
              autoFocus
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              sx={{ gridColumn: { sm: '1 / -1' } }}
            />
          )}
        />
        <Controller
          name="species"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Espécie"
              placeholder="Ex.: Rosa gallica"
              required
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />
        <Controller
          name="flowerType"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              select
              label="Tipo"
              required
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ??
                (flowerType ? FLOWER_TYPE_HINTS[flowerType as FlowerType] : '')
              }
            >
              {FLOWER_TYPES.map((type) => (
                <MenuItem key={type} value={type}>
                  {FLOWER_TYPE_LABELS[type]}
                </MenuItem>
              ))}
            </TextField>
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
          name="harvestDate"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              type="date"
              label="Data de corte"
              required
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ?? 'A vida em vaso começa neste dia.'
              }
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { max: toIsoDate(new Date()) },
              }}
            />
          )}
        />
        <Controller
          name="vaseLifeDays"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Vida em vaso"
              required
              error={!!fieldState.error}
              helperText={
                fieldState.error?.message ??
                'Quantos dias a flor dura depois do corte.'
              }
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">dias</InputAdornment>
                  ),
                },
                htmlInput: { inputMode: 'numeric' },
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
