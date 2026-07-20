import { Link } from '@tanstack/react-router'
import { type ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/components/data-table'
import { acaoOptions } from '../data/data'
import { type Vaga } from '../data/schema'
import { slaDaVaga } from '../lib/sla-vaga'
import { SlaIndicator } from './sla-indicator'
import { StatusBadge } from './status-badge'

// Contrato de colunas da lista (IA v1): Chamado, Cargo, Unidade/Área,
// Status, Ação atual, SLA, Recrutadora — sem seleção em massa neste loop.
export const vagasColumns: ColumnDef<Vaga>[] = [
  {
    accessorKey: 'chamado',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Chamado' />
    ),
    cell: ({ row }) => (
      <Link
        to='/vagas/$vagaId'
        params={{ vagaId: row.original.id }}
        className='font-medium hover:underline'
        data-no-row-click
      >
        {row.getValue('chamado')}
      </Link>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'cargo',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Cargo' />
    ),
    meta: { label: 'Cargo', className: 'max-w-0 w-1/3' },
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='truncate font-medium'>{row.getValue('cargo')}</span>
        {row.original.funcao && (
          <span className='truncate text-xs text-muted-foreground'>
            {row.original.funcao}
          </span>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'unidade',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Unidade / Área' />
    ),
    meta: { label: 'Unidade / Área' },
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span>{row.getValue('unidade')}</span>
        <span className='text-xs text-muted-foreground'>
          {row.original.area}
        </span>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    meta: { label: 'Status' },
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'acaoAtual',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Ação atual' />
    ),
    meta: { label: 'Ação atual' },
    cell: ({ row }) => {
      const acao = acaoOptions.find(
        (option) => option.value === row.getValue('acaoAtual')
      )

      if (!acao) {
        return null
      }

      return (
        <div className='flex items-center gap-2'>
          <acao.icon className='size-4 text-muted-foreground' />
          <span>{acao.label}</span>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    id: 'sla',
    // SLA derivado em runtime (lib/sla-vaga.ts) — nunca lido de campo gravado
    accessorFn: (vaga) => slaDaVaga(vaga),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='SLA' />
    ),
    meta: { label: 'SLA' },
    cell: ({ row }) => <SlaIndicator diasUteis={row.getValue('sla')} />,
  },
  {
    accessorKey: 'recrutadora',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Recrutadora' />
    ),
    meta: { label: 'Recrutadora' },
    cell: ({ row }) => <span>{row.getValue('recrutadora')}</span>,
  },
]
