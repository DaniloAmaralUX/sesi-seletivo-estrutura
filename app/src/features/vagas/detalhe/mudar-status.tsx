import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { statusOptions } from '../data/data'
import { type StatusVaga, type Vaga } from '../data/schema'
import { transicoesPermitidas } from '../data/transicoes'
import { useVagasStore } from '../data/vagas-store'

// Ação de mudar o Status da Vaga, restrita às transições da matriz B1. Cancelar
// exige motivo (invariante do schema — CONTEXT.md).
export function MudarStatus({ vaga }: { vaga: Vaga }) {
  const mudarStatus = useVagasStore((s) => s.mudarStatus)
  const [cancelando, setCancelando] = useState(false)
  const [motivo, setMotivo] = useState('')

  const destinos = transicoesPermitidas(vaga.status)
  if (destinos.length === 0) return null

  const opcoes = destinos
    .map((valor) => statusOptions.find((o) => o.value === valor))
    .filter((o): o is (typeof statusOptions)[number] => Boolean(o))

  function selecionar(destino: StatusVaga) {
    if (destino === 'cancelada') {
      setMotivo('')
      setCancelando(true)
      return
    }
    mudarStatus(vaga.id, destino)
  }

  function confirmarCancelamento() {
    if (!motivo.trim()) return
    mudarStatus(vaga.id, 'cancelada', motivo.trim())
    setCancelando(false)
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='outline' size='sm'>
            Mudar status
            <ChevronDown className='size-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {opcoes.map((opcao) => (
            <DropdownMenuItem
              key={opcao.value}
              onSelect={() => selecionar(opcao.value)}
            >
              <opcao.icon />
              {opcao.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={cancelando} onOpenChange={setCancelando}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar vaga</DialogTitle>
            <DialogDescription>
              Informe o motivo do cancelamento. Ele fica registrado na vaga.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-2'>
            <Label htmlFor='motivo-cancelamento'>Motivo do cancelamento</Label>
            <Textarea
              id='motivo-cancelamento'
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder='Ex.: Contenção orçamentária da Unidade.'
            />
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setCancelando(false)}>
              Voltar
            </Button>
            <Button
              variant='destructive'
              disabled={!motivo.trim()}
              onClick={confirmarCancelamento}
            >
              Cancelar vaga
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
