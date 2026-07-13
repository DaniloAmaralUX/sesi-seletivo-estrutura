import { create } from 'zustand'
import { feriadosDaUnidadeNoIntervalo } from '../lib/feriados'
import { diasUteis } from '../lib/sla'
import { type StatusVaga, type Vaga, type VagaCreateInput } from './schema'
import { podeTransicionar } from './transicoes'
import { vagas as vagasSeed } from './vagas'

// Porta de persistência (mock em memória). É o ÚNICO ponto de mutação das
// Vagas — trocar o mock por API real significa reescrever só este arquivo, sem
// tocar telas (CLAUDE.md §3.4). O estado some no reload: é o seam, não a API.

type VagasState = {
  vagas: Vaga[]
  criar: (input: VagaCreateInput) => Vaga
  atualizar: (id: string, patch: Partial<Vaga>) => void
  mudarStatus: (id: string, novo: StatusVaga, motivo?: string) => void
}

function proximoId(vagas: Vaga[]): string {
  const maior = vagas.reduce((max, vaga) => {
    const n = Number.parseInt(vaga.id.replace(/\D/g, ''), 10)
    return Number.isFinite(n) && n > max ? n : max
  }, 0)
  return `VAGA-${String(maior + 1).padStart(4, '0')}`
}

// SLA de uma vaga recém-criada: dias úteis da abertura até hoje, com os
// feriados da Unidade (motor real do ADR 0002).
function slaInicialDiasUteis(dataAbertura: Date, unidade: string): number {
  const hoje = new Date()
  return diasUteis(
    dataAbertura,
    hoje,
    feriadosDaUnidadeNoIntervalo(unidade, dataAbertura, hoje)
  )
}

export const useVagasStore = create<VagasState>()((set, get) => ({
  vagas: vagasSeed,

  criar: (input) => {
    const vagas = get().vagas
    const seq = vagas.length + 1
    const nova: Vaga = {
      id: proximoId(vagas),
      chamado: input.chamado?.trim() || `CH-${500000 + seq}`,
      codigoVaga:
        input.codigoVaga?.trim() || `VG-2026-${String(seq).padStart(3, '0')}`,
      dataRecebimento: input.dataRecebimento ?? input.dataAbertura,
      origemDoCadastro: 'manual',
      gestorSolicitante: input.gestorSolicitante,
      unidade: input.unidade,
      area: input.area,
      tipoContrato: input.tipoContrato,
      motivoContratacao: input.motivoContratacao,
      cargo: input.cargo,
      nivel: input.nivel,
      funcao: input.funcao,
      pcd: input.pcd,
      recrutadora: input.recrutadora,
      dataAbertura: input.dataAbertura,
      // Ao criar, nasce Aberta na etapa inicial e o SLA começa (B5).
      status: 'aberta',
      acaoAtual: 'solicitacao-recebida',
      dataAcao: input.dataAbertura,
      observacoes: input.observacoes,
      slaDiasUteis: slaInicialDiasUteis(input.dataAbertura, input.unidade),
    }
    set({ vagas: [nova, ...vagas] })
    return nova
  },

  atualizar: (id, patch) =>
    set((state) => ({
      vagas: state.vagas.map((vaga) =>
        vaga.id === id ? { ...vaga, ...patch } : vaga
      ),
    })),

  mudarStatus: (id, novo, motivo) =>
    set((state) => ({
      vagas: state.vagas.map((vaga) => {
        if (vaga.id !== id) return vaga
        if (!podeTransicionar(vaga.status, novo)) return vaga
        const encerra = novo === 'cancelada' || novo === 'finalizada'
        return {
          ...vaga,
          status: novo,
          ...(encerra ? { dataEncerramento: new Date() } : {}),
          ...(novo === 'cancelada' ? { motivoCancelamento: motivo } : {}),
        }
      }),
    })),
}))

// Selectors/hooks — telas leem daqui, nunca do array estático.
export const useVagas = () => useVagasStore((s) => s.vagas)
export const useVaga = (id: string) =>
  useVagasStore((s) => s.vagas.find((vaga) => vaga.id === id))
