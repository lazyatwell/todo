import { Archive, CalendarDays, Send, Zap } from 'lucide-react'
import { QUADRANTS } from '@/constants/quadrants'

const icons = {
  [QUADRANTS.URGENT_IMPORTANT]: Zap,
  [QUADRANTS.NOT_URGENT_IMPORTANT]: CalendarDays,
  [QUADRANTS.URGENT_NOT_IMPORTANT]: Send,
  [QUADRANTS.NOT_URGENT_NOT_IMPORTANT]: Archive,
}

export default function QuadrantIcon({ quadrant, ...props }) {
  const Icon = icons[quadrant]
  return <Icon aria-hidden="true" {...props} />
}
