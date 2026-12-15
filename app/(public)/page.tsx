import { Box, Card, CardContent, Stack, Typography } from '@mui/material'

import { LinkButton } from '@/components/ui/LinkButton'
import { instance } from '@/instances'
import { instanceUi } from '@/instances/ui'

export default function HomePage() {
  return (
    <Stack spacing={6}>
      <Box sx={{ maxWidth: 720 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          {instance.home.title}
        </Typography>
        <Typography
          variant="h6"
          component="p"
          color="text.secondary"
          sx={{ fontWeight: 400 }}
        >
          {instance.home.subtitle}
        </Typography>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ mt: 4 }}
        >
          <LinkButton href="/offers" variant="contained" size="large">
            Explorar ofertas
          </LinkButton>
          <LinkButton
            href="/establishment/register"
            variant="outlined"
            size="large"
          >
            Cadastrar meu estabelecimento
          </LinkButton>
          <LinkButton href="/establishments" variant="text" size="large">
            Ver estabelecimentos
          </LinkButton>
        </Stack>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
        }}
      >
        {instance.home.steps.map((step, i) => {
          const StepIcon = instanceUi.homeStepIcons[i]
          return (
            <Card key={step.title}>
              <CardContent>
                <StepIcon color="primary" />
                <Typography variant="h6" component="h2" sx={{ mt: 1 }}>
                  {step.title}
                </Typography>
                <Typography color="text.secondary">
                  {step.description}
                </Typography>
              </CardContent>
            </Card>
          )
        })}
      </Box>
    </Stack>
  )
}
