import type { BriefRequest, BriefView } from '@engine'
import { createContext, useCallback, useContext, useMemo, useRef, type ReactNode } from 'react'
import type { IndexedDirectory } from '@/engine/names'
import { plural } from '@/lib/format'
import { ROLES } from '@/lib/game'
import { planningDay } from '@/lib/season'
import { PLANNING_AHEAD, usePlan, type Plan, type View } from './usePlan'
import { useCheckIns, type CheckInActions } from './useCheckIns'
import { useBrief } from './useEngine'

type PlannerValue = IndexedDirectory &
  CheckInActions & {
    plan: Plan
    update: (change: Partial<Plan>) => void
    goTo: (view: View) => void
    brief?: BriefView
    busy: boolean
    error?: string
    checkedAt?: number
    gamesOn: (player: number, games: number) => string
  }

const PlannerContext = createContext<PlannerValue | undefined>(undefined)

const rosterOf = ({ directory, teams }: IndexedDirectory, plan: Plan, team: number, side: number) => {
  const replay = directory.series.find(({ index }) => index === plan.series)
  const base = replay ? replay.players[replay.teams.indexOf(team)] : (teams.get(team)?.players ?? [])
  return ROLES.map((_, role) => plan.swaps[side * ROLES.length + role] ?? base[role])
}

export const PlannerProvider = ({ indexed, checkedAt, children }: { indexed: IndexedDirectory; checkedAt?: number; children: ReactNode }) => {
  const [plan, update] = usePlan(indexed)
  const actions = useCheckIns()
  const parked = useRef<Partial<Plan>>({})

  const goTo = useCallback(
    (view: View) => {
      if (view === plan.view) return
      if (view === 'record') parked.current = { team: plan.team, against: plan.against, bestOf: plan.bestOf, series: plan.series, swaps: plan.swaps, games: plan.games }
      const returning = parked.current.team === plan.team ? parked.current : { series: PLANNING_AHEAD }
      update({ view, ...(plan.view === 'record' ? returning : {}) })
    },
    [plan, update],
  )
  const { checkIns } = actions

  const request = useMemo(() => {
    const teams = [plan.team, plan.against]
    const players = teams.map((team, side) => rosterOf(indexed, plan, team, side))
    const onIce = new Set(players.flat())
    return {
      teams,
      players,
      bestOf: plan.bestOf,
      beforeSeries: plan.series,
      day: planningDay(indexed.directory, plan.team, plan.against),
      blocks: plan.blocks,
      checkIns: plan.series === PLANNING_AHEAD ? checkIns.filter(({ player }) => onIce.has(player)) : [],
      ...(plan.view === 'live' ? { live: true, entered: plan.games } : {}),
    } as unknown as BriefRequest
  }, [indexed, plan, checkIns])

  const { brief, busy, error } = useBrief(request)
  const gamesOn = useCallback((player: number, games: number) => plural(games, indexed.teams.get(indexed.players.get(player)?.team ?? -1)?.own ? 'game' : 'pro game'), [indexed])
  const value = useMemo(() => ({ ...indexed, ...actions, plan, update, goTo, brief, busy, error, checkedAt, gamesOn }), [indexed, actions, plan, update, goTo, brief, busy, error, checkedAt, gamesOn])
  return <PlannerContext value={value}>{children}</PlannerContext>
}

export const usePlanner = () => {
  const value = useContext(PlannerContext)
  if (!value) throw new Error('usePlanner needs a PlannerProvider')
  return value
}
