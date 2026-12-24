import type { BriefRequest, ChallengeRequest, ChallengeView, CheckIn, PracticeStep } from '@engine'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadBrief, loadChallenge } from '@/engine/client'
import type { IndexedDirectory } from '@/engine/names'
import { BLOCK_GAMES, GAMES } from '@/lib/game'
import { planningDay } from '@/lib/season'
import { PLANNING_AHEAD, readPlan } from '@/planner/state/usePlan'

export const BANS = 2
const SCRIMMED = 2

export type Verdict = { before: number; after: number; scrims: PracticeStep[] }

type Attempt = { seat: number; seed: number; bans: number[][]; held: number[] }

const newSeed = () => Math.floor(Math.random() * 100_000)
const freshAttempt = (seat: number): Attempt => ({ seat, seed: newSeed(), bans: [], held: [] })
const isOver = ({ rounds }: ChallengeView) => rounds.length === GAMES.length || Boolean(rounds.at(-1)?.fell)

export const useChallenge = (indexed: IndexedDirectory, startSeat: number) => {
  const [attempt, setAttempt] = useState(() => freshAttempt(startSeat))
  const [view, setView] = useState<ChallengeView>()
  const [verdict, setVerdict] = useState<Verdict>()

  const match = useMemo(() => {
    const { team, against } = readPlan('', indexed)
    const teams = [team, against]
    return { teams, players: teams.map((id) => indexed.teams.get(id)!.players), bestOf: GAMES.length, beforeSeries: PLANNING_AHEAD, day: planningDay(indexed.directory, team, against), blocks: 1 }
  }, [indexed])

  const ask = useCallback(
    (current: Attempt, checkIns: CheckIn[] = [], odds = false) =>
      loadChallenge({ ...current, brief: { ...match, checkIns } as unknown as BriefRequest, odds } as unknown as ChallengeRequest),
    [match],
  )

  useEffect(() => {
    let current = true
    ask(attempt).then((next) => current && setView(next), () => undefined)
    return () => void (current = false)
  }, [ask, attempt])

  const over = view !== undefined && isOver(view)
  const played = view?.rounds.length

  useEffect(() => {
    if (!over) return
    let current = true
    const judge = async () => {
      const { options } = await loadBrief({ ...match, checkIns: [] } as unknown as BriefRequest)
      const scrims = options.filter(({ role }) => role === attempt.seat).slice(0, SCRIMMED)
      const checkIns = scrims.map(({ player, champion }) => ({ player, champion, games: BLOCK_GAMES, avoid: false }) as CheckIn)
      const [before, after] = [await ask(attempt, [], true), await ask(attempt, checkIns, true)]
      if (current) setVerdict({ before: before.fallChance, after: after.fallChance, scrims })
    }
    judge().catch(() => undefined)
    return () => void (current = false)
  }, [over, played, attempt, ask, match])

  const restart = useCallback((seat = attempt.seat) => {
    setVerdict(undefined)
    setView(undefined)
    setAttempt(freshAttempt(seat))
  }, [attempt.seat])

  const toggleBan = (champion: number) =>
    setAttempt((current) => {
      const kept = current.held.filter((held) => held !== champion)
      return { ...current, held: kept.length < current.held.length ? kept : [...kept, champion].slice(-BANS) }
    })

  const draft = () => setAttempt((current) => ({ ...current, bans: [...current.bans, current.held], held: [] }))

  return { ...attempt, match, view, verdict, over, toggleBan, draft, restart }
}
