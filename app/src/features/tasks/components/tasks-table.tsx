import { getRouteApi } from '@tanstack/react-router'
import { DataTable } from '@/components/data-table'
import { priorities, statuses } from '../data/data'
import { type Task } from '../data/schema'
import { DataTableBulkActions } from './data-table-bulk-actions'
import { tasksColumns } from './tasks-columns'

const route = getRouteApi('/_authenticated/tasks/')

type TasksTableProps = {
  data: Task[]
}

// Legado do template — migrado para o DataTable genérico
// (padrão canônico: features/vagas/components/vagas-table.tsx)
export function TasksTable({ data }: TasksTableProps) {
  return (
    <DataTable
      data={data}
      columns={tasksColumns}
      urlState={{
        search: route.useSearch(),
        navigate: route.useNavigate(),
        pagination: { defaultPage: 1, defaultPageSize: 10 },
        globalFilter: { enabled: true, key: 'filter' },
        columnFilters: [
          { columnId: 'status', searchKey: 'status', type: 'array' },
          { columnId: 'priority', searchKey: 'priority', type: 'array' },
        ],
      }}
      toolbar={{
        searchPlaceholder: 'Filter by title or ID...',
        filters: [
          { columnId: 'status', title: 'Status', options: statuses },
          { columnId: 'priority', title: 'Priority', options: priorities },
        ],
      }}
      globalFilterFn={(row, _columnId, filterValue) => {
        const id = String(row.getValue('id')).toLowerCase()
        const title = String(row.getValue('title')).toLowerCase()
        const searchValue = String(filterValue).toLowerCase()

        return id.includes(searchValue) || title.includes(searchValue)
      }}
      bulkActions={(table) => <DataTableBulkActions table={table} />}
    />
  )
}
