import type { BriefRequest, BriefView } from '@engine'
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { IndexedDirectory } from '@/engine/names'
import { ROLES } from '@/lib/game'
import { PLANNING_AHEAD, usePlan, type Plan } from './usePlan'
import { useCheckIns, type CheckInActions } from './useCheckIns'
import { useBrief } from './useEngine'

type PlannerValue = IndexedDirectory &
  CheckInActions & {
    plan: Plan
    update: (change: Partial<Plan>) => void
    brief?: BriefView
    busy: boolean
    error?: string
  }

const PlannerContext = createContext<PlannerValue | undefined>(undefined)

const rosterOf = ({ directory, teams }: IndexedDirectory, plan: Plan, team: number, side: number) => {
  const replay = directory.series.find(({ index }) => index === plan.series)
  const base = replay ? replay.players[replay.teams.indexOf(team)] : (teams.get(team)?.players ?? [])
  return ROLES.map((_, role) => plan.swaps[side * ROLES.length + role] ?? base[role])
}

export const PlannerProvider = ({ indexed, children }: { indexed: IndexedDirectory; children: ReactNode }) => {
  const [plan, update] = usePlan(indexed)
  const actions = useCheckIns()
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
      blocks: plan.blocks,
      checkIns: plan.series === PLANNING_AHEAD ? checkIns.filter(({ player }) => onIce.has(player)) : [],
    } as unknown as BriefRequest
  }, [indexed, plan, checkIns])

  const { brief, busy, error } = useBrief(request)
  const value = useMemo(() => ({ ...indexed, ...actions, plan, update, brief, busy, error }), [indexed, actions, plan, update, brief, busy, error])
  return <PlannerContext value={value}>{children}</PlannerContext>
}

export const usePlanner = () => {
  const value = useContext(PlannerContext)
  if (!value) throw new Error('usePlanner needs a PlannerProvider')
  return value
}
