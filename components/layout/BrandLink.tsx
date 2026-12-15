'use client'

import Link from 'next/link'
import { Stack, Typography } from '@mui/material'

import { instance } from '@/instances'
import { instanceUi } from '@/instances/ui'

export function BrandLink({ href = '/' }: { href?: string }) {
  return (
    <Stack
      component={Link}
      href={href}
      direction="row"
      spacing={1}
      sx={{
        alignItems: 'center',
        color: 'primary.main',
        textDecoration: 'none',
      }}
    >
      <instanceUi.Icon />
      <Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
        {instance.name}
      </Typography>
    </Stack>
  )
}
