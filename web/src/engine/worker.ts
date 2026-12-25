import { ThinIce } from '@engine'
import type { BriefRequest, BriefView, ChallengeRequest, ChallengeView, DirectoryView, ForecastView } from '@engine'
import archiveUrl from '@data/archive.txt?url'
import season from '@data/season.json?raw'
import secondDivision from '@data/second-division.txt?raw'

export type Call = { id: number } & (
  | { kind: 'directory' }
  | { kind: 'brief'; request: BriefRequest }
  | { kind: 'forecast'; request: BriefRequest }
  | { kind: 'challenge'; request: ChallengeRequest }
  | { kind: 'field'; teams: string }
  | { kind: 'update'; games: string; fixtures: string }
)
export type Reply = { id: number; result: DirectoryView | BriefView | ForecastView | ChallengeView } | { id: number; error: string }

const loadEngine = async () => {
  const response = await fetch(archiveUrl)
  if (!response.ok) throw new Error(`Match archive answered ${response.status}`)
  return new ThinIce(await response.text(), season, secondDivision)
}

const engine = loadEngine()

const readDirectory = (ready: ThinIce) => JSON.parse(ready.directoryJson())

const run = (ready: ThinIce, call: Call) => {
  switch (call.kind) {
    case 'directory':
      return readDirectory(ready)
    case 'brief':
      return JSON.parse(ready.briefJson(JSON.stringify(call.request)))
    case 'forecast':
      return JSON.parse(ready.forecastJson(JSON.stringify(call.request)))
    case 'challenge':
      return JSON.parse(ready.challengeJson(JSON.stringify(call.request)))
    case 'field':
      ready.field(call.teams)
      return readDirectory(ready)
    case 'update':
      ready.update(call.games, call.fixtures)
      return readDirectory(ready)
  }
}

self.onmessage = async ({ data }: MessageEvent<Call>) => {
  const reply: Reply = await engine.then((ready) => run(ready, data)).then(
    (result) => ({ id: data.id, result }),
    (error: Error) => ({ id: data.id, error: error.message }),
  )
  self.postMessage(reply)
}
