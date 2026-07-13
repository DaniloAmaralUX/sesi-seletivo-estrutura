import { describe, expect, it } from 'vitest'
import { ACOES_VAGA, STATUS_VAGA, vagaSchema, type Vaga } from './schema'
import { vagas } from './vagas'

// Vaga mínima válida (só campos obrigatórios)
const vagaValida: Vaga = {
  id: 'vaga-teste-1',
  chamado: 'CH-0001',
  codigoVaga: 'VG-0001',
  dataRecebimento: new Date('2026-01-05'),
  origemDoCadastro: 'manual',
  gestorSolicitante: 'Gestor Teste',
  unidade: 'Unidade Teste',
  area: 'Área Teste',
  tipoContrato: 'indeterminado',
  cargo: 'Analista',
  pcd: false,
  recrutadora: 'Recrutadora Teste',
  dataAbertura: new Date('2026-01-06'),
  status: 'aberta',
  acaoAtual: 'solicitacao-recebida',
  dataAcao: new Date('2026-01-06'),
  slaDiasUteis: 3,
}

describe('vagaSchema', () => {
  it('aceita uma vaga válida', () => {
    const result = vagaSchema.safeParse(vagaValida)
    expect(result.success).toBe(true)
  })

  it('rejeita status fora do enum', () => {
    const result = vagaSchema.safeParse({
      ...vagaValida,
      status: 'inexistente',
    })
    expect(result.success).toBe(false)
  })

  it('rejeita acaoAtual fora do enum', () => {
    const result = vagaSchema.safeParse({
      ...vagaValida,
      acaoAtual: 'triagem',
    })
    expect(result.success).toBe(false)
  })

  it('exige motivoCancelamento quando status = cancelada', () => {
    const semMotivo = vagaSchema.safeParse({
      ...vagaValida,
      status: 'cancelada',
    })
    expect(semMotivo.success).toBe(false)

    const comMotivo = vagaSchema.safeParse({
      ...vagaValida,
      status: 'cancelada',
      motivoCancelamento: 'Orçamento congelado',
    })
    expect(comMotivo.success).toBe(true)
  })
})

describe('mock de vagas', () => {
  it('passa inteiro no schema sem lançar', () => {
    expect(() => vagaSchema.array().parse(vagas)).not.toThrow()
  })

  it('tem pelo menos 50 itens', () => {
    expect(vagas.length).toBeGreaterThanOrEqual(50)
  })
})

describe('enums do domínio', () => {
  it('STATUS_VAGA tem 6 status', () => {
    expect(STATUS_VAGA).toHaveLength(6)
  })

  it('ACOES_VAGA tem 10 ações na ordem canônica', () => {
    expect(ACOES_VAGA).toEqual([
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
    ])
  })
})
