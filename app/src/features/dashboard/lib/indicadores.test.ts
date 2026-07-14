import { describe, expect, it } from 'vitest'
import { type StatusVaga, type Vaga } from '@/features/vagas/data/schema'
import {
  contagemPorAcao,
  contagemPorStatus,
  contagemPorUnidade,
  resumoSla,
  vagasEmAtencao,
} from './indicadores'

let seq = 0
function vaga(over: Partial<Vaga> & { status: StatusVaga }): Vaga {
  seq++
  return {
    id: `VAGA-${seq}`,
    chamado: `CH-${seq}`,
    codigoVaga: `VG-${seq}`,
    dataRecebimento: new Date('2026-01-05'),
    origemDoCadastro: 'manual',
    gestorSolicitante: 'Gestor',
    unidade: 'SESI Recife',
    area: 'Educação',
    tipoContrato: 'indeterminado',
    cargo: 'Analista',
    pcd: false,
    recrutadora: 'Recrutadora',
    dataAbertura: new Date('2026-01-06'),
    acaoAtual: 'solicitacao-recebida',
    dataAcao: new Date('2026-01-06'),
    slaDiasUteis: 5,
    ...over,
  }
}

describe('resumoSla (vagas ativas)', () => {
  it('classifica por severidade e calcula média e % dentro da meta', () => {
    const vagas = [
      vaga({ status: 'aberta', slaDiasUteis: 5 }), // ok
      vaga({ status: 'aberta', slaDiasUteis: 16 }), // atenção
      vaga({ status: 'suspensa', slaDiasUteis: 25 }), // estourado
      vaga({ status: 'finalizada', slaDiasUteis: 50 }), // terminal → ignorada
    ]
    const r = resumoSla(vagas)
    expect(r.total).toBe(3) // só ativas
    expect(r.estourado).toBe(1)
    expect(r.atencao).toBe(1)
    expect(r.dentroMeta).toBe(2) // total - estourado
    expect(r.mediaDiasUteis).toBe(Math.round((5 + 16 + 25) / 3))
    expect(r.percentualDentroMeta).toBe(Math.round((2 / 3) * 100))
  })

  it('lida com conjunto sem ativas', () => {
    const r = resumoSla([vaga({ status: 'arquivada' })])
    expect(r.total).toBe(0)
    expect(r.mediaDiasUteis).toBe(0)
    expect(r.percentualDentroMeta).toBe(0)
  })
})

describe('contagens', () => {
  it('contagemPorStatus cobre os 6 status na ordem canônica', () => {
    const vagas = [
      vaga({ status: 'aberta' }),
      vaga({ status: 'aberta' }),
      vaga({ status: 'cancelada', motivoCancelamento: 'x' }),
    ]
    const c = contagemPorStatus(vagas)
    expect(c).toHaveLength(6)
    expect(c[0]).toMatchObject({ status: 'aberta', total: 2 })
    expect(c.find((x) => x.status === 'cancelada')?.total).toBe(1)
    expect(c.find((x) => x.status === 'suspensa')?.total).toBe(0)
  })

  it('contagemPorAcao conta só as ativas', () => {
    const vagas = [
      vaga({ status: 'aberta', acaoAtual: 'inscricoes' }),
      vaga({ status: 'finalizada', acaoAtual: 'admissao' }),
    ]
    const c = contagemPorAcao(vagas)
    expect(c.find((x) => x.acao === 'inscricoes')?.total).toBe(1)
    expect(c.find((x) => x.acao === 'admissao')?.total).toBe(0) // terminal fora
  })

  it('contagemPorUnidade ordena do maior para o menor', () => {
    const vagas = [
      vaga({ status: 'aberta', unidade: 'SESI Recife' }),
      vaga({ status: 'aberta', unidade: 'SESI Recife' }),
      vaga({ status: 'aberta', unidade: 'SESI Caruaru' }),
    ]
    const c = contagemPorUnidade(vagas)
    expect(c[0]).toEqual({ unidade: 'SESI Recife', total: 2 })
    expect(c[1]).toEqual({ unidade: 'SESI Caruaru', total: 1 })
  })
})

describe('vagasEmAtencao', () => {
  it('retorna só ativas não-ok, da mais crítica para a menos', () => {
    const vagas = [
      vaga({ status: 'aberta', slaDiasUteis: 5 }), // ok → fora
      vaga({ status: 'aberta', slaDiasUteis: 16 }), // atenção
      vaga({ status: 'congelada', slaDiasUteis: 30 }), // estourado
      vaga({ status: 'finalizada', slaDiasUteis: 40 }), // terminal → fora
    ]
    const r = vagasEmAtencao(vagas)
    expect(r).toHaveLength(2)
    expect(r[0].slaDiasUteis).toBe(30) // mais crítica primeiro
    expect(r[1].slaDiasUteis).toBe(16)
  })
})
