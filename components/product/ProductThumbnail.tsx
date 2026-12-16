import { Avatar } from '@mui/material'

import { instanceUi } from '@/instances/ui'

type ProductThumbnailProps = {
  name: string
  photoUrl: string | null
  size?: number
}

/**
 * Product photo, or the instance's resource icon when there's none (or it
 * fails to load): food in FoodRescue, a flower in FloRescue.
 */
export function ProductThumbnail({
  name,
  photoUrl,
  size = 40,
}: ProductThumbnailProps) {
  return (
    <Avatar
      variant="rounded"
      src={photoUrl ?? undefined}
      alt={name}
      sx={{
        width: size,
        height: size,
        bgcolor: 'action.hover',
        color: 'text.secondary',
      }}
    >
      <instanceUi.ResourceIcon sx={{ fontSize: size * 0.55 }} />
    </Avatar>
  )
}
