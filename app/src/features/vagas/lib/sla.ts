// Meta de SLA da Vaga: 20 dias úteis (ADR 0002). Função pura — o motor real
// de dias úteis (feriados injetados) é Fase 2; aqui só a severidade sobre um
// valor precomputado.
export const SLA_META_DIAS_UTEIS = 20

export function slaSeverity(diasUteis: number): 'ok' | 'atencao' | 'estourado' {
  if (diasUteis >= SLA_META_DIAS_UTEIS) return 'estourado'
  if (diasUteis >= SLA_META_DIAS_UTEIS - 5) return 'atencao'
  return 'ok'
}
