import { getRouteApi } from '@tanstack/react-router'
import { DataTable } from '@/components/data-table'
import { acaoOptions, statusOptions } from '../data/data'
import { type Vaga } from '../data/schema'
import { vagasColumns } from './vagas-columns'

const route = getRouteApi('/_authenticated/vagas/')

type VagasTableProps = {
  data: Vaga[]
}

export function VagasTable({ data }: VagasTableProps) {
  const navigate = route.useNavigate()

  return (
    <DataTable
      data={data}
      columns={vagasColumns}
      urlState={{
        search: route.useSearch(),
        navigate,
        pagination: { defaultPage: 1, defaultPageSize: 10 },
        globalFilter: { enabled: true, key: 'filter' },
        columnFilters: [
          { columnId: 'status', searchKey: 'status', type: 'array' },
          { columnId: 'acaoAtual', searchKey: 'acao', type: 'array' },
        ],
      }}
      toolbar={{
        searchPlaceholder: 'Filtrar por chamado ou cargo...',
        filters: [
          { columnId: 'status', title: 'Status', options: statusOptions },
          { columnId: 'acaoAtual', title: 'Ação', options: acaoOptions },
        ],
      }}
      globalFilterFn={(row, _columnId, filterValue) => {
        const chamado = String(row.getValue('chamado')).toLowerCase()
        const cargo = String(row.getValue('cargo')).toLowerCase()
        const searchValue = String(filterValue).toLowerCase()

        return chamado.includes(searchValue) || cargo.includes(searchValue)
      }}
      onRowClick={(vaga) =>
        navigate({ to: '/vagas/$vagaId', params: { vagaId: vaga.id } })
      }
      emptyMessage='Nenhuma vaga encontrada. Ajuste a busca ou limpe os filtros.'
    />
  )
}
