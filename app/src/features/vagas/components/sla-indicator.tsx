import {
  CircleAlert,
  CircleCheck,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SLA_META_DIAS_UTEIS, slaSeverity } from '../lib/sla'

// Cor e ícone por severidade (tokens --sla-*)
const severityConfig: Record<
  ReturnType<typeof slaSeverity>,
  { icon: LucideIcon; className: string }
> = {
  ok: { icon: CircleCheck, className: 'text-sla-ok' },
  atencao: { icon: TriangleAlert, className: 'text-sla-atencao' },
  estourado: { icon: CircleAlert, className: 'text-sla-estourado' },
}

type SlaIndicatorProps = {
  diasUteis: number
  className?: string
}

export function SlaIndicator({ diasUteis, className }: SlaIndicatorProps) {
  const severity = severityConfig[slaSeverity(diasUteis)]

  return (
    <span
      className={cn(
        'flex items-center gap-1.5 font-mono text-sm font-medium tabular-nums',
        severity.className,
        className
      )}
    >
      <severity.icon className='size-4' aria-hidden='true' />
      {diasUteis}/{SLA_META_DIAS_UTEIS} dias úteis
    </span>
  )
}
