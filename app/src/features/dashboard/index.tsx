import { Link } from '@tanstack/react-router'
import { AlertTriangle, Briefcase, CircleCheck, Timer } from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { PapelSwitcher } from '@/components/papel-switcher'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { SlaIndicator } from '@/features/vagas/components/sla-indicator'
import { StatusBadge } from '@/features/vagas/components/status-badge'
import { type StatusVaga } from '@/features/vagas/data/schema'
import { useVagas } from '@/features/vagas/data/vagas-store'
import { SLA_META_DIAS_UTEIS } from '@/features/vagas/lib/sla'
import { slaDaVaga } from '@/features/vagas/lib/sla-vaga'
import {
  contagemPorAcao,
  contagemPorStatus,
  contagemPorUnidade,
  resumoSla,
  vagasEmAtencao,
} from './lib/indicadores'

// Painel da Gestora de RH — indicadores REAIS das Vagas, todos derivados do
// store via funções puras de agregação (lib/indicadores). Só dados agregados,
// nada de campo sensível de candidato (LGPD).

// Cor de cada Status para as barras do gráfico (tokens --status-* do theme.css,
// expostos como --color-status-* dentro do @theme).
const statusFill: Record<StatusVaga, string> = {
  aberta: 'var(--color-status-aberta)',
  suspensa: 'var(--color-status-suspensa)',
  congelada: 'var(--color-status-congelada)',
  cancelada: 'var(--color-status-cancelada)',
  finalizada: 'var(--color-status-finalizada)',
  arquivada: 'var(--color-status-arquivada)',
}

const MAX_ATENCAO = 8

export function Dashboard() {
  const vagas = useVagas()

  const sla = resumoSla(vagas, slaDaVaga)
  const porStatus = contagemPorStatus(vagas)
  const porAcao = contagemPorAcao(vagas)
  const porUnidade = contagemPorUnidade(vagas)
  const atencao = vagasEmAtencao(vagas, slaDaVaga)

  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header fixed>
        <Search className='me-auto' />
        <PapelSwitcher />
        <ThemeSwitch />
        <ConfigDrawer />
        <ProfileDropdown />
      </Header>

      {/* ===== Main ===== */}
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Painel</h1>
          <p className='text-muted-foreground'>
            Visão da Gestora de RH — acompanhamento das vagas e do SLA
          </p>
        </div>

        {/* ===== KPIs ===== */}
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <KpiCard
            title='Vagas ativas'
            icon={Briefcase}
            value={sla.total}
            hint='Abertas, suspensas ou congeladas'
          />
          <KpiCard
            title='Dentro da meta'
            icon={CircleCheck}
            value={`${sla.percentualDentroMeta}%`}
            hint={`${sla.dentroMeta} de ${sla.total} vaga(s) ativas`}
          />
          <KpiCard
            title='Estouradas'
            icon={AlertTriangle}
            value={sla.estourado}
            hint={`SLA acima de ${SLA_META_DIAS_UTEIS} dias úteis`}
            emphasis={sla.estourado > 0}
          />
          <KpiCard
            title='Tempo médio'
            icon={Timer}
            value={sla.mediaDiasUteis}
            hint={`de ${SLA_META_DIAS_UTEIS} dias úteis de meta`}
          />
        </div>

        {/* ===== Gráficos ===== */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
          {/* Vagas por status */}
          <Card>
            <CardHeader>
              <CardTitle>Vagas por status</CardTitle>
              <CardDescription>
                Distribuição de todas as vagas pela situação atual
              </CardDescription>
            </CardHeader>
            <CardContent className='ps-2'>
              <ResponsiveContainer width='100%' height={300}>
                <BarChart data={porStatus}>
                  <XAxis
                    dataKey='label'
                    stroke='currentColor'
                    className='text-muted-foreground'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke='currentColor'
                    className='text-muted-foreground'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    width={28}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
                    content={<ChartTooltip unit='vaga(s)' />}
                  />
                  <Bar dataKey='total' radius={[4, 4, 0, 0]}>
                    {porStatus.map((item) => (
                      <Cell key={item.status} fill={statusFill[item.status]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Pipeline por etapa */}
          <Card>
            <CardHeader>
              <CardTitle>Pipeline por etapa</CardTitle>
              <CardDescription>
                Em que ação estão as vagas ativas (10 etapas)
              </CardDescription>
            </CardHeader>
            <CardContent className='ps-2'>
              <ResponsiveContainer width='100%' height={340}>
                <BarChart
                  layout='vertical'
                  data={porAcao}
                  margin={{ left: 8, right: 16 }}
                >
                  <XAxis
                    type='number'
                    allowDecimals={false}
                    stroke='currentColor'
                    className='text-muted-foreground'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    type='category'
                    dataKey='label'
                    stroke='currentColor'
                    className='text-muted-foreground'
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={150}
                    interval={0}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
                    content={<ChartTooltip unit='vaga(s) ativas' />}
                  />
                  <Bar
                    dataKey='total'
                    fill='var(--primary)'
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Vagas por unidade */}
          <Card>
            <CardHeader>
              <CardTitle>Vagas por unidade</CardTitle>
              <CardDescription>
                Total de vagas em cada Unidade do SESI
              </CardDescription>
            </CardHeader>
            <CardContent>
              {porUnidade.length === 0 ? (
                <p className='text-sm text-muted-foreground'>
                  Nenhuma vaga cadastrada.
                </p>
              ) : (
                <UnidadeList itens={porUnidade} />
              )}
            </CardContent>
          </Card>

          {/* Precisam de atenção */}
          <Card>
            <CardHeader>
              <CardTitle>Precisam de atenção</CardTitle>
              <CardDescription>
                Vagas ativas em atenção ou com SLA estourado
              </CardDescription>
            </CardHeader>
            <CardContent>
              {atencao.length === 0 ? (
                <div className='flex flex-col items-center gap-2 py-8 text-center'>
                  <CircleCheck className='size-8 text-sla-ok' />
                  <p className='text-sm font-medium'>Tudo em dia</p>
                  <p className='text-sm text-muted-foreground'>
                    Nenhuma vaga ativa precisa de atenção no momento.
                  </p>
                </div>
              ) : (
                <ul className='divide-y'>
                  {atencao.slice(0, MAX_ATENCAO).map(({ vaga, sla: dias }) => (
                    <li key={vaga.id}>
                      <Link
                        to='/vagas/$vagaId'
                        params={{ vagaId: vaga.id }}
                        className='flex flex-wrap items-center justify-between gap-2 py-3 transition-colors hover:bg-muted/50'
                      >
                        <div className='flex min-w-0 items-center gap-2'>
                          <span className='truncate font-medium'>
                            {vaga.cargo}
                          </span>
                          <StatusBadge status={vaga.status} />
                        </div>
                        <SlaIndicator diasUteis={dias} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {atencao.length > MAX_ATENCAO && (
                <p className='pt-3 text-sm text-muted-foreground'>
                  +{atencao.length - MAX_ATENCAO} outra(s) vaga(s) precisando de
                  atenção.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}

type KpiCardProps = {
  title: string
  icon: React.ComponentType<{ className?: string }>
  value: string | number
  hint: string
  emphasis?: boolean
}

function KpiCard({
  title,
  icon: Icon,
  value,
  hint,
  emphasis = false,
}: KpiCardProps) {
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{title}</CardTitle>
        <Icon
          className={cn(
            'size-4 text-muted-foreground',
            emphasis && 'text-sla-estourado'
          )}
        />
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            'text-2xl font-bold tabular-nums',
            emphasis && 'text-sla-estourado'
          )}
        >
          {value}
        </div>
        <p className='text-xs text-muted-foreground'>{hint}</p>
      </CardContent>
    </Card>
  )
}

function UnidadeList({
  itens,
}: {
  itens: Array<{ unidade: string; total: number }>
}) {
  const maior = Math.max(...itens.map((i) => i.total), 1)
  return (
    <ul className='flex flex-col gap-3'>
      {itens.map((item) => (
        <li key={item.unidade} className='flex flex-col gap-1'>
          <div className='flex items-center justify-between gap-2 text-sm'>
            <span className='truncate'>{item.unidade}</span>
            <span className='font-medium tabular-nums'>{item.total}</span>
          </div>
          <div className='h-2 w-full overflow-hidden rounded-full bg-muted'>
            <div
              className='h-full rounded-full bg-primary'
              style={{ width: `${(item.total / maior) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

type ChartTooltipProps = {
  active?: boolean
  payload?: Array<{ value: number; payload: { label: string } }>
  unit: string
}

function ChartTooltip({ active, payload, unit }: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className='rounded-md border bg-background px-3 py-2 text-sm shadow-md'>
      <p className='font-medium'>{item.payload.label}</p>
      <p className='text-muted-foreground tabular-nums'>
        {item.value} {unit}
      </p>
    </div>
  )
}
