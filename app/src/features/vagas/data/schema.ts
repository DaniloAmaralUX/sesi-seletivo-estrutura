import { z } from 'zod'

// Status = situação da Vaga. Eixo independente da Ação atual (ADR 0001).
export const STATUS_VAGA = [
  'aberta',
  'suspensa',
  'congelada',
  'cancelada',
  'finalizada',
  'arquivada',
] as const

export const statusVagaSchema = z.enum(STATUS_VAGA)
export type StatusVaga = z.infer<typeof statusVagaSchema>

// Ação atual = etapa do processo seletivo. Lista ORDENADA (ADR 0001).
export const ACOES_VAGA = [
  'solicitacao-recebida',
  'encaminhada-ao-gestor',
  'chamado-juridico',
  'inscricoes',
  'prova',
  'entrevista-rh',
  'entrevista-gestor',
  'habilitacao',
  'divulgacao-do-resultado',
  'admissao',
] as const

export const acaoVagaSchema = z.enum(ACOES_VAGA)
export type AcaoVaga = z.infer<typeof acaoVagaSchema>

// Atores com login. Gestor solicitante e Jurídico são dados, não usuários.
export const PAPEIS = ['recrutadora', 'gestora-rh', 'admin'] as const
export type Papel = (typeof PAPEIS)[number]

export const vagaSchema = z
  .object({
    id: z.string(),
    // Nº do chamado — identificador de exibição da Vaga
    chamado: z.string(),
    codigoVaga: z.string(),
    dataRecebimento: z.coerce.date(),
    origemDoCadastro: z.enum(['manual', 'importacao']),
    // Só para vagas importadas (ex.: planilha de origem)
    fonteDosDados: z.string().optional(),
    gestorSolicitante: z.string(),
    unidade: z.string(),
    area: z.string(),
    tipoContrato: z.enum([
      'determinado',
      'indeterminado',
      'estagiario',
      'intermitente',
    ]),
    motivoContratacao: z.string().optional(),
    cargo: z.string(),
    nivel: z.enum(['I', 'II', 'III', 'IV', 'V', 'VI']).optional(),
    funcao: z.string().optional(),
    pcd: z.boolean(),
    recrutadora: z.string(),
    dataAbertura: z.coerce.date(),
    status: statusVagaSchema,
    acaoAtual: acaoVagaSchema,
    dataAcao: z.coerce.date(),
    observacoes: z.string().optional(),
    // Mock precomputado — o motor real de dias úteis é Fase 2 (ADR 0002)
    slaDiasUteis: z.number(),
    dataEncaminhamentoGestor: z.coerce.date().optional(),
    dataRetornoGestor: z.coerce.date().optional(),
    chamadoJuridico: z.string().optional(),
    aberturaChamadoJuridico: z.coerce.date().optional(),
    recebimentoParecerJuridico: z.coerce.date().optional(),
    divulgacaoResultado: z.coerce.date().optional(),
    previsaoAdmissao: z.coerce.date().optional(),
    // 🔒 Dados sensíveis de candidato (LGPD) — visíveis só para Admin (B7)
    candidatoSelecionado: z.string().optional(),
    genero: z.enum(['feminino', 'masculino', 'nao-informado']).optional(),
    candidatoInterno: z.boolean().optional(),
    gerouBanco: z.boolean().optional(),
    qtdCandidatosAplicados: z.number().optional(),
    // Reabertura = NOVO registro vinculado à Vaga anterior
    reaberturaDe: z.string().optional(),
    dataEncerramento: z.coerce.date().optional(),
    motivoCancelamento: z.string().optional(),
  })
  .refine(
    (vaga) => vaga.status !== 'cancelada' || Boolean(vaga.motivoCancelamento),
    {
      message: 'motivoCancelamento é obrigatório quando status = cancelada',
      path: ['motivoCancelamento'],
    }
  )

export type Vaga = z.infer<typeof vagaSchema>
