import { readFileSync } from 'node:fs'
import { ThinIce } from '@engine'
import type { BriefRequest, BriefView, ChallengeView, DirectoryView } from '@engine'
import { beforeAll, describe, expect, it } from 'vitest'
import { indexDirectory } from '@/engine/names'
import type { IndexedDirectory } from '@/engine/names'
import { championArt } from '@/lib/champions'
import { isDecided, type GameEntry } from '@/planner/state/entries'
import { PLANNING_AHEAD, readPlan, writePlan } from '@/planner/state/usePlan'

const CASE_SERIES = 2432

const JANUARY = 20836
const CLOUD9_2027 = ['Frog', 'Blaber', 'Loki', 'Yeon', 'CoreJJ']

const readData = (name: string) => readFileSync(new URL(`../../../data/${name}`, import.meta.url), 'utf8')

let engine: ThinIce
let indexed: IndexedDirectory

type Ask = Omit<BriefRequest, 'checkIns' | 'live' | 'entered'> & { live?: boolean; entered?: GameEntry[]; checkIns: { player: number; champion: number; games: number; avoid: boolean }[] }

const brief = (request: Ask): BriefView => JSON.parse(engine.briefJson(JSON.stringify(request)))
const CLOUD9 = 'Cloud9'
const named = (name: string) => indexed.directory.teams.find(({ id }) => indexed.names.team(id) === name)!

beforeAll(() => {
  engine = new ThinIce(readData('archive.txt'), readData('season.json'), readData('second-division.txt'))
  indexed = indexDirectory(JSON.parse(engine.directoryJson()) as DirectoryView)
})

describe('engine in JavaScript', () => {
  const caseRequest = (): Ask => {
    const replay = indexed.directory.series.find(({ index }) => index === CASE_SERIES)!
    const order = replay.teams[0] === named(CLOUD9).id ? [0, 1] : [1, 0]
    return { teams: order.map((side) => replay.teams[side]), players: order.map((side) => replay.players[side]), bestOf: replay.bestOf, beforeSeries: CASE_SERIES, day: 0, blocks: 8, checkIns: [] }
  }

  it('repeats the case study computed on the JVM', () => {
    const [first] = brief(caseRequest()).plan
    expect(indexed.names.player(first.player)).toBe('Tactical')
    expect(indexed.names.champion(first.champion)).toBe('Ziggs')
    expect(first.experience).toBe(4)
  })

  it('follows a series game by game', () => {
    const request = caseRequest()
    const games = brief(request).played.map(({ winner, picks }) => ({ won: winner === request.teams[0], picks: picks.map(({ champion }) => champion) }))
    const beforeGameFour = brief({ ...request, live: true, entered: games.slice(0, 3) })
    const bot = beforeGameFour.sides[0].seats[3]
    expect(indexed.names.player(bot.player)).toBe('Tactical')
    expect(bot.thin[3]).toBeCloseTo(1)
    expect(beforeGameFour.next?.game).toBe(3)
    expect(isDecided(games, request.bestOf)).toBe(true)
    expect(brief({ ...request, live: true, entered: games }).next).toBeNull()
  })

  it('lowers the late risk when scrims are logged', () => {
    const sides = [named(CLOUD9), named('LYON')]
    const request = { teams: sides.map(({ id }) => id), players: sides.map(({ players }) => players), bestOf: 5, beforeSeries: PLANNING_AHEAD, day: JANUARY, blocks: 1, checkIns: [] }
    const { plan } = brief(request)
    const [step] = plan
    const late = (view: BriefView) => view.sides[0].seats[step.role].lateThin
    const logged = brief({ ...request, checkIns: [{ player: step.player, champion: step.champion, games: 5, avoid: false }] })
    expect(late(logged)).toBeLessThan(late(brief(request)))
  })

  it('fields the 2027 lineups', () => {
    const cloud9 = named(CLOUD9)
    expect(cloud9.current).toBe(true)
    expect(cloud9.players.map(indexed.names.player)).toEqual(CLOUD9_2027)
    expect(indexed.directory.fixtures.every(({ teams }) => teams.every((id) => indexed.teams.has(id)))).toBe(true)
  })

  it('has a portrait for every champion in the archive', () => {
    expect(indexed.directory.champions.filter((name) => !championArt(name))).toEqual([])
  })
})

describe('plan links', () => {
  it('survive a round trip', () => {
    const plan = { ...readPlan('', indexed), blocks: 9, bestOf: 3, view: 'opponent' as const, swaps: { 3: 7 }, games: [{ won: false, picks: [1, 2, 3, 4, 5, 6, 7, 8, 9, -1] }] }
    expect(readPlan(writePlan(plan), indexed)).toEqual(plan)
  })

  it('fall back to a usable plan when the link is broken', () => {
    const plan = readPlan('team=999999&bo=four&blocks=400&view=nowhere&series=-8&games=w1.2-lzz', indexed)
    expect(indexed.names.team(plan.team)).toBe('Cloud9')
    expect(plan).toMatchObject({ bestOf: 5, blocks: 12, view: 'rink', series: PLANNING_AHEAD, games: [] })
  })

  it('plays the break challenge to a fall and thickens the ice with scrims', () => {
    const cloud9 = named(CLOUD9)
    const lyon = named('LYON')
    const seat = 1
    const base: Ask = { teams: [cloud9.id, lyon.id], players: [cloud9.players, lyon.players], bestOf: 5, beforeSeries: -1, day: JANUARY, blocks: 0, checkIns: [] }
    const play = (bans: number[][], odds = false, checkIns: Ask['checkIns'] = []): ChallengeView =>
      JSON.parse(engine.challengeJson(JSON.stringify({ brief: { ...base, checkIns }, seat, seed: 7, bans, held: [], odds })))
    const isOver = ({ rounds }: ChallengeView) => rounds.length === base.bestOf || rounds.some(({ fell }) => fell)

    const bans: number[][] = []
    let view = play(bans)
    while (!isOver(view)) {
      bans.push(view.targets.slice(0, 2).map(({ champion }) => champion))
      view = play(bans)
    }
    expect(view.rounds.map(({ champion }) => champion).some((champion) => bans.flat().includes(champion))).toBe(false)

    const scrims = brief({ ...base, blocks: 1 }).options.filter(({ role }) => role === seat).slice(0, 2)
    const checkIns = scrims.map(({ player, champion }) => ({ player, champion, games: 5, avoid: false }))
    expect(checkIns).toHaveLength(2)
    expect(play(bans, true, checkIns).fallChance).toBeLessThan(play(bans, true).fallChance)
  })
})
