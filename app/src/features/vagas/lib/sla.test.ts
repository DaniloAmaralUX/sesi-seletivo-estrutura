import { describe, expect, it } from 'vitest'
import { SLA_META_DIAS_UTEIS, slaSeverity } from './sla'

describe('slaSeverity', () => {
  it('retorna ok abaixo de 15 dias úteis', () => {
    expect(slaSeverity(0)).toBe('ok')
    expect(slaSeverity(14)).toBe('ok')
  })

  it('retorna atencao entre 15 e 19 dias úteis', () => {
    expect(slaSeverity(15)).toBe('atencao')
    expect(slaSeverity(19)).toBe('atencao')
  })

  it('retorna estourado a partir de 20 dias úteis (meta)', () => {
    expect(slaSeverity(20)).toBe('estourado')
    expect(slaSeverity(40)).toBe('estourado')
  })
})

describe('SLA_META_DIAS_UTEIS', () => {
  it('é 20 dias úteis (ADR 0002)', () => {
    expect(SLA_META_DIAS_UTEIS).toBe(20)
  })
})
