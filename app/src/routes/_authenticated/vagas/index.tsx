import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Vagas } from '@/features/vagas'
import { acaoVagaSchema, statusVagaSchema } from '@/features/vagas/data/schema'

const vagasSearchSchema = z.object({
  filter: z.string().optional().catch(''),
  status: z.array(statusVagaSchema).optional().catch([]),
  acao: z.array(acaoVagaSchema).optional().catch([]),
  page: z.number().optional().catch(1),
  pageSize: z.number().optional().catch(10),
})

export const Route = createFileRoute('/_authenticated/vagas/')({
  validateSearch: vagasSearchSchema,
  component: Vagas,
})
