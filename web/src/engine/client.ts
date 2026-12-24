import type { BriefRequest, BriefView, DirectoryView } from '@engine'
import type { Call, Reply } from './worker'

type Pending = { resolve: (value: never) => void; reject: (reason: Error) => void }
type Request = Call extends infer Each ? (Each extends Call ? Omit<Each, 'id'> : never) : never

let worker: Worker | undefined
let nextId = 0
const pending = new Map<number, Pending>()

const startWorker = () => {
  const started = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  started.onmessage = ({ data }: MessageEvent<Reply>) => {
    const waiting = pending.get(data.id)
    pending.delete(data.id)
    if ('error' in data) waiting?.reject(new Error(data.error))
    else waiting?.resolve(data.result as never)
  }
  started.onerror = () => {
    pending.forEach(({ reject }) => reject(new Error('The engine stopped')))
    pending.clear()
    worker = undefined
  }
  return started
}

const ask = <Result>(request: Request) =>
  new Promise<Result>((resolve, reject) => {
    worker ??= startWorker()
    const id = nextId++
    pending.set(id, { resolve, reject } as Pending)
    worker.postMessage({ ...request, id })
  })

let directory: Promise<DirectoryView> | undefined

export const loadDirectory = () => (directory ??= ask<DirectoryView>({ kind: 'directory' }))

export const loadBrief = (request: BriefRequest) => ask<BriefView>({ kind: 'brief', request })
