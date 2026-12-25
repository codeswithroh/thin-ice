import type { SeriesView } from '@engine'
import { useCallback, useMemo } from 'react'
import { useLocation, useSearch } from 'wouter'
import type { IndexedDirectory } from '@/engine/names'
import { describeTeams } from '@/lib/ownTeams'
import { nextFixture } from '@/lib/season'
import { isDecided, readGames, writeGames, type GameEntry } from './entries'

export const VIEWS = ['rink', 'practice', 'opponent', 'live', 'season', 'record'] as const
export type View = (typeof VIEWS)[number]

export type Plan = {
  team: number
  against: number
  bestOf: number
  series: number
  blocks: number
  view: View
  swaps: Record<string, number>
  games: GameEntry[]
}

export const PLANNING_AHEAD = -1
export const MAX_BLOCKS = 12
const HOME_TEAM = 'Cloud9'

const integer = (value: string | null, fallback: number) => (value !== null && /^-?\d+$/.test(value) ? Number(value) : fallback)

const readSwaps = (text: string | null): Plan['swaps'] =>
  Object.fromEntries((text ?? '').split(',').map((entry) => entry.split(':')).filter(([seat, player]) => seat && player).map(([seat, player]) => [seat, Number(player)]))

const writeSwaps = (swaps: Plan['swaps']) => Object.entries(swaps).map(([seat, player]) => `${seat}:${player}`).join(',')

const usualOpponent = (series: SeriesView[], team: number) => {
  const meetings = new Map<number, number>()
  series.filter((entry) => entry.teams.includes(team)).forEach((entry) => {
    const other = entry.teams.find((id) => id !== team) ?? team
    meetings.set(other, (meetings.get(other) ?? 0) + 1)
  })
  return [...meetings].sort((a, b) => b[1] - a[1])[0]?.[0]
}

const whileOpen = (games: GameEntry[], bestOf: number) => games.filter((_, index) => !isDecided(games.slice(0, index), bestOf))

export const viewIn = (search: string): View => {
  const view = new URLSearchParams(search).get('view')
  return VIEWS.find((known) => known === view) ?? 'rink'
}

export const readPlan = (search: string, { directory, teams }: IndexedDirectory): Plan => {
  const params = new URLSearchParams(search)
  const home = directory.teams.find(({ name }) => name === HOME_TEAM)?.id ?? directory.teams[0].id
  const asked = integer(params.get('team'), home)
  const team = teams.has(asked) ? asked : home
  const series = integer(params.get('series'), PLANNING_AHEAD)
  const replay = directory.series.find(({ index, teams: sides }) => index === series && sides.includes(team))
  const upcoming = nextFixture(directory, team)
  const wanted = integer(params.get('against'), PLANNING_AHEAD)
  const usual = upcoming?.teams.find((id) => id !== team) ?? usualOpponent(directory.series, team) ?? home
  const opponent = replay?.teams.find((id) => id !== team) ?? (teams.has(wanted) ? wanted : usual)
  const usualLength = nextFixture(directory, team, opponent)?.bestOf ?? 5
  const bestOf = replay?.bestOf ?? (integer(params.get('bo'), usualLength) === 3 ? 3 : 5)
  return {
    team,
    against: opponent,
    bestOf,
    series: replay ? series : PLANNING_AHEAD,
    blocks: Math.min(MAX_BLOCKS, Math.max(1, integer(params.get('blocks'), 6))),
    view: viewIn(search),
    swaps: readSwaps(params.get('swap')),
    games: whileOpen(readGames(params.get('games'), directory.champions.length), bestOf),
  }
}

export const writePlan = ({ team, against, bestOf, series, blocks, view, swaps, games }: Plan) => {
  const params = new URLSearchParams({ team: String(team), against: String(against), bo: String(bestOf), blocks: String(blocks), view })
  describeTeams(params, [team, against])
  if (series !== PLANNING_AHEAD) params.set('series', String(series))
  if (Object.keys(swaps).length) params.set('swap', writeSwaps(swaps))
  if (games.length) params.set('games', writeGames(games))
  return params.toString()
}

const startsOver = (change: Partial<Plan>) => (['team', 'against', 'series'] as const).some((key) => key in change)

export const usePlan = (indexed: IndexedDirectory) => {
  const search = useSearch()
  const [, navigate] = useLocation()
  const plan = useMemo(() => readPlan(search, indexed), [search, indexed])
  const update = useCallback((change: Partial<Plan>) => navigate(`/plan?${writePlan({ ...plan, ...(startsOver(change) ? { games: [] } : {}), ...change })}`, { replace: !change.view }), [plan, navigate])
  return [plan, update] as const
}
