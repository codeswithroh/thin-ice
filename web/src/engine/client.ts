import type { BriefRequest, BriefView, ChallengeRequest, ChallengeView, DirectoryView, ForecastView } from '@engine'
import { DAY_MS } from '@/lib/format'
import { dropTeam, keepTeam, ownTeams } from '@/lib/ownTeams'
import type { OwnTeam } from '@/lib/teamCode'
import { readFeed } from './feed'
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

const fieldTeams = () => ask<DirectoryView>({ kind: 'field', teams: JSON.stringify(ownTeams()) })

export const loadDirectory = () => (directory ??= ownTeams().length ? fieldTeams() : ask<DirectoryView>({ kind: 'directory' }))

const listeners = new Set<(directory: DirectoryView) => void>()

export const onTeamsChange = (listener: (directory: DirectoryView) => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

const afterChange = async () => {
  directory = fieldTeams()
  const changed = await directory
  listeners.forEach((listener) => listener(changed))
}

export const saveTeam = (team: OwnTeam) => {
  keepTeam(team)
  return afterChange()
}

export const removeTeam = (id: number) => {
  dropTeam(id)
  return afterChange()
}

const refresh = async (known: DirectoryView) => {
  const { games, fixtures, checkedAt } = await readFeed(Math.max(...known.series.map(({ day }) => day)) * DAY_MS)
  if (!games.length && !fixtures.length) return { directory: known, checkedAt }
  directory = ask<DirectoryView>({ kind: 'update', games: JSON.stringify(games), fixtures: JSON.stringify(fixtures) })
  return { directory: await directory, checkedAt }
}

let refreshed: ReturnType<typeof refresh> | undefined

export const refreshDirectory = (known: DirectoryView) => (refreshed ??= refresh(known))

export const loadForecast = (request: BriefRequest) => ask<ForecastView>({ kind: 'forecast', request })

export const loadChallenge = (request: ChallengeRequest) => ask<ChallengeView>({ kind: 'challenge', request })

export const loadBrief = (request: BriefRequest) => ask<BriefView>({ kind: 'brief', request })
