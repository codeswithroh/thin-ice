import { ThinIce } from '@engine'
import type { BriefRequest, BriefView, DirectoryView } from '@engine'
import archiveUrl from '@data/archive.txt?url'

export type Call = { id: number } & ({ kind: 'directory' } | { kind: 'brief'; request: BriefRequest })
export type Reply = { id: number; result: DirectoryView | BriefView } | { id: number; error: string }

const loadEngine = async () => {
  const response = await fetch(archiveUrl)
  if (!response.ok) throw new Error(`Match archive answered ${response.status}`)
  return new ThinIce(await response.text())
}

const engine = loadEngine()

const answer = async (call: Call) => {
  const ready = await engine
  return JSON.parse(call.kind === 'directory' ? ready.directoryJson() : ready.briefJson(JSON.stringify(call.request)))
}

self.onmessage = async ({ data }: MessageEvent<Call>) => {
  const reply: Reply = await answer(data).then(
    (result) => ({ id: data.id, result }),
    (error: Error) => ({ id: data.id, error: error.message }),
  )
  self.postMessage(reply)
}
