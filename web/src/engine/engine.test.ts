import { readFileSync } from 'node:fs'
import { ThinIce } from '@engine'
import type { BriefRequest, BriefView, DirectoryView } from '@engine'
import { beforeAll, describe, expect, it } from 'vitest'
import { indexDirectory } from '@/engine/names'
import type { IndexedDirectory } from '@/engine/names'
import { championArt } from '@/lib/champions'
import { PLANNING_AHEAD, readPlan, writePlan } from '@/planner/state/usePlan'

const CASE_SERIES = 2432

let engine: ThinIce
let indexed: IndexedDirectory

type Ask = Omit<BriefRequest, 'checkIns'> & { checkIns: { player: number; champion: number; games: number; avoid: boolean }[] }

const brief = (request: Ask): BriefView => JSON.parse(engine.briefJson(JSON.stringify(request)))
const CLOUD9 = 'Cloud9'
const named = (name: string) => indexed.directory.teams.find(({ id }) => indexed.names.team(id) === name)!

beforeAll(() => {
  engine = new ThinIce(readFileSync(new URL('../../../data/archive.txt', import.meta.url), 'utf8'))
  indexed = indexDirectory(JSON.parse(engine.directoryJson()) as DirectoryView)
})

describe('engine in JavaScript', () => {
  it('repeats the case study computed on the JVM', () => {
    const replay = indexed.directory.series.find(({ index }) => index === CASE_SERIES)!
    const order = replay.teams[0] === named(CLOUD9).id ? [0, 1] : [1, 0]
    const [first] = brief({ teams: order.map((side) => replay.teams[side]), players: order.map((side) => replay.players[side]), bestOf: replay.bestOf, beforeSeries: CASE_SERIES, blocks: 8, checkIns: [] }).plan
    expect(indexed.names.player(first.player)).toBe('Tactical')
    expect(indexed.names.champion(first.champion)).toBe('Ziggs')
    expect(first.experience).toBe(4)
  })

  it('lowers the late risk when scrims are logged', () => {
    const sides = [named(CLOUD9), named('LYON')]
    const request = { teams: sides.map(({ id }) => id), players: sides.map(({ players }) => players), bestOf: 5, beforeSeries: PLANNING_AHEAD, blocks: 1, checkIns: [] }
    const { plan } = brief(request)
    const [step] = plan
    const late = (view: BriefView) => view.sides[0].seats[step.role].lateThin
    const logged = brief({ ...request, checkIns: [{ player: step.player, champion: step.champion, games: 5, avoid: false }] })
    expect(late(logged)).toBeLessThan(late(brief(request)))
  })

  it('has a portrait for every champion in the archive', () => {
    expect(indexed.directory.champions.filter((name) => !championArt(name))).toEqual([])
  })
})

describe('plan links', () => {
  it('survive a round trip', () => {
    const plan = { ...readPlan('', indexed), blocks: 9, bestOf: 3, view: 'opponent' as const, swaps: { 3: 7 } }
    expect(readPlan(writePlan(plan), indexed)).toEqual(plan)
  })

  it('fall back to a usable plan when the link is broken', () => {
    const plan = readPlan('team=999999&bo=four&blocks=400&view=nowhere&series=-8', indexed)
    expect(indexed.names.team(plan.team)).toBe('Cloud9')
    expect(plan).toMatchObject({ bestOf: 5, blocks: 12, view: 'rink', series: PLANNING_AHEAD })
  })
})
