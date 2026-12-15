'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  FormControlLabel,
  InputAdornment,
  MenuItem,
  Stack,
  Switch,
  TextField,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'

import { useCreateProduct, useProducts } from '@/hooks/useProducts'
import { applyServerErrors } from '@/lib/forms/applyServerErrors'

import { ALLERGEN_LABELS, STORAGE_TEMPERATURE_LABELS } from './labels'
import { foodrescueMeta } from './meta'
import {
  createFoodItemSchema,
  FOOD_ITEM_FORM_FIELDS,
  type FoodItemFormValues,
  toCreateFoodItemRequest,
} from './schema'
import { ALLERGENS, STORAGE_TEMPERATURES } from './types'

/** Category is free text; these are only suggestions, merged with the ones already in use. */
const SUGGESTED_CATEGORIES = foodrescueMeta.resource.suggestedCategories

/** FoodRescue's resource form (hot spot 1): mirrors RegisterFoodItemDTO. */
export function FoodItemForm() {
  const router = useRouter()
  const createProduct = useCreateProduct()
  const { data: products } = useProducts()
  const [formError, setFormError] = useState<string | null>(null)
  const { control, handleSubmit, setError } = useForm<FoodItemFormValues>({
    resolver: zodResolver(createFoodItemSchema),
    defaultValues: {
      name: '',
      category: '',
      originalPrice: '',
      photoUrl: '',
      storageTemperature: '',
      allergens: [],
      surpriseBag: false,
    },
  })

  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          ...(products ?? []).map((p) => p.category),
          ...SUGGESTED_CATEGORIES,
        ])
      ).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [products]
  )

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const product = await createProduct.mutateAsync(
        toCreateFoodItemRequest(values)
      )
      router.push(`/dashboard/products/${product.id}?created=1`)
    } catch (error) {
      setFormError(applyServerErrors(error, setError, FOOD_ITEM_FORM_FIELDS))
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
              label="Nome do produto"
              required
              autoFocus
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
              sx={{ gridColumn: { sm: '1 / -1' } }}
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
        <Controller
          name="storageTemperature"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              select
              label="Armazenamento"
              required
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            >
              {STORAGE_TEMPERATURES.map((temperature) => (
                <MenuItem key={temperature} value={temperature}>
                  {STORAGE_TEMPERATURE_LABELS[temperature]}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="allergens"
          control={control}
          render={({ field }) => (
            <Autocomplete
              multiple
              options={ALLERGENS}
              value={field.value}
              onChange={(_, value) => field.onChange(value)}
              getOptionLabel={(allergen) => ALLERGEN_LABELS[allergen]}
              renderInput={(params) => (
                <TextField
                  {...params}
                  inputRef={field.ref}
                  onBlur={field.onBlur}
                  label="Alergênicos (opcional)"
                />
              )}
            />
          )}
        />
        <Controller
          name="surpriseBag"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Switch
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
              label="Sacola surpresa (sempre 75% de desconto)"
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
          Cadastrar produto
        </Button>
      </Stack>
    </Stack>
  )
}
