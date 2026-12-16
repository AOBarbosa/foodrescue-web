import type { SvgIconComponent } from '@mui/icons-material'
import type { ComponentType } from 'react'

import type { ProductDTO } from '@/types/product'

import type { InstanceId } from './id'

/**
 * What a PerishRescue instance decides in the frontend, as plain data: the
 * frontend's hot spots. Everything else (login, offers, reservations, risk,
 * recommendations, indicators) is shared by every instance.
 *
 * Plain data only, so the API layer, the session cookies and server
 * components can import it without pulling in client components.
 */
export type InstanceMeta = {
  id: InstanceId
  /** Brand shown in the header and the page titles. */
  name: string
  /** Page description (`<meta name="description">`). */
  description: string
  /** Prefix of the session cookies, so two instances on localhost never share a session. */
  cookiePrefix: string
  palette: { primary: string; secondary: string; background: string }
  home: {
    title: string
    subtitle: string
    steps: { title: string; description: string }[]
  }
  offerer: {
    /** Categories the instance's API accepts (`perishrescue.offerer.categories`). */
    categories: readonly string[]
    categoryLabels: Record<string, string>
    /** "Padarias, restaurantes, mercados e lanchonetes". */
    examples: string
  }
  resource: {
    /** Route of the instance's AbstractResourceController, e.g. `/food-items`. */
    apiPath: string
    /** Header of the deadline column and row in the dashboard. */
    deadlineLabel: string
    listSubtitle: string
    newSubtitle: string
    emptyDescription: string
    /** Suggestions for the free-text category field. */
    suggestedCategories: readonly string[]
  }
  /** Where the forecast window ends, in the instance's own words (hot spot 4). */
  horizon: {
    /** "até o fechamento de hoje" */
    until: string
    /** "no fechamento" */
    at: string
  }
  indicators: {
    /** Title of the "units saved" KPI. */
    savedUnitsTitle: string
    pageSubtitle: string
  }
}

/** The instance's components: icon and everything that depends on its resource fields. */
export type InstanceUi = {
  Icon: SvgIconComponent
  /** Placeholder of a resource without a photo (list and summary). */
  ResourceIcon: SvgIconComponent
  homeStepIcons: [SvgIconComponent, SvgIconComponent, SvgIconComponent]
  /** Form that registers a new resource and opens its page. */
  ResourceForm: ComponentType
  /** Chip with how close the resource is to its deadline. */
  ResourceStatusChip: ComponentType<{ resource: ProductDTO }>
  /** ISO date (`yyyy-MM-dd`) used to sort and show the resource's deadline, or `null`. */
  deadlineOf: (resource: ProductDTO) => string | null
  /** Rows the summary card adds after the shared ones. */
  summaryRows: (resource: ProductDTO) => [string, string][]
}
