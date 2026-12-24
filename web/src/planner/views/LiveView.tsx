import { ArrowCounterClockwiseIcon, FastForwardIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { ROLES } from '@/lib/game'
import { Button } from '@/ui/Button'
import { Tooltip } from '@/ui/Tooltip'
import { BanList } from '../parts/BanList'
import { SeriesRecap } from '../parts/SeriesRecap'
import { SeriesTape } from '../parts/SeriesTape'
import { SpendTable } from '../parts/SpendTable'
import { ViewSkeleton } from '../PlannerSkeleton'
import { emptyDraft, isDecided, NO_PICK, scoreOf, spentIn } from '../state/entries'
import { usePlanner } from '../state/PlannerContext'
import type { ReadyViewProps } from './types'
import styles from './LiveView.module.css'

const SIDES = [0, 1] as const
const NOTHING_LEFT = 0.97

export const LiveView = ({ brief }: ReadyViewProps) => {
  const { names, plan, update, busy } = usePlanner()
  const { games, bestOf } = plan
  const [draft, setDraft] = useState(emptyDraft)
  const number = games.length
  const decided = isDecided(games, bestOf)
  const { wins, losses } = scoreOf(games)
  const { next } = brief

  useEffect(() => setDraft(emptyDraft()), [number, plan.team, plan.series])

  if (!next && !decided) return <ViewSkeleton />

  const pick = (seat: number, champion: number) => setDraft((current) => current.map((held, index) => (index === seat ? (held === champion ? NO_PICK : champion) : held === champion ? NO_PICK : held)))
  const record = (won: boolean, picks = draft) => update({ games: [...games, { won, picks }] })
  const actual = brief.played[number]
  const spent = spentIn(games)
  const drafted = spentIn([{ won: true, picks: draft }])
  const missing = draft.filter((champion) => champion === NO_PICK).length
  const own = brief.sides[0].seats
  const least = next && [...own].sort((a, b) => b.thin[next.game] - a.thin[next.game])[0]
  const experienceOf = (seat: number, champion: number) => brief.sides[Math.floor(seat / ROLES.length)].seats[seat % ROLES.length].champions.find((entry) => entry.champion === champion)?.experience ?? 0
  const later = next ? own.reduce((total, _, role) => total + (next.spending[role].find(({ champion }) => champion === draft[role])?.price ?? 0), 0) : 0

  return (
    <section className={`${styles.view} ${busy ? styles.busy : ''}`}>
      <header className={styles.header}>
        <div className={styles.title}>
          {decided ? (
            <h1>
              {names.team(plan.team)} {wins > losses ? 'won' : 'lost'} <em>{wins}–{losses}</em>
            </h1>
          ) : (
            <h1 key={number}>
              Game {number + 1}. {least && names.player(least.player)} has <em>{least && next && least.thin[next.game] > NOTHING_LEFT ? 'nothing settled left' : 'the least left'}</em>
            </h1>
          )}
          <div className={styles.actions}>
            {number > 0 && (
              <Tooltip label={`Take back game ${number}`}>
                <Button look="outline" onClick={() => update({ games: games.slice(0, -1) })}>
                  <ArrowCounterClockwiseIcon weight="bold" /> Undo
                </Button>
              </Tooltip>
            )}
            {actual && (
              <Tooltip label="Fill in the real draft and result, then forecast the rest again">
                <Button look="light" onClick={() => record(actual.winner === plan.team, actual.picks.map(({ champion }) => champion))}>
                  <FastForwardIcon weight="fill" /> Play game {number + 1} as it happened
                </Button>
              </Tooltip>
            )}
          </div>
        </div>
        <SeriesTape experience={experienceOf} games={games} bestOf={bestOf} reach={brief.reach} draft={draft} decided={decided} />
      </header>
      {decided && <SeriesRecap games={games} experience={experienceOf} />}
      {next && !decided && (
        <>
          <div className={styles.tables}>
            {SIDES.map((side) => (
              <SpendTable
                key={side}
                title={names.team(brief.sides[side].team)}
                seats={brief.sides[side].seats}
                spending={next.spending.slice(side * ROLES.length, (side + 1) * ROLES.length)}
                game={next.game}
                bestOf={bestOf}
                draft={draft.slice(side * ROLES.length, (side + 1) * ROLES.length)}
                taken={new Set([...spent, ...draft])}
                own={side === 0}
                onPick={(role, champion) => pick(side * ROLES.length + role, champion)}
              />
            ))}
          </div>
          <div className={styles.bans}>
            <BanList title="Ban first" note={`What hurts ${names.team(plan.against)} most in game ${next.game + 1}`} bans={next.bans} taken={drafted} />
            <BanList title="Worst bans against you" note={`What hurts ${names.team(plan.team)} most in game ${next.game + 1}`} bans={next.threats} taken={drafted} />
          </div>
          <footer className={styles.footer}>
            <p aria-live="polite">
              {missing === draft.length ? (
                'Click a champion to draft it, or a slot to search for one.'
              ) : later > 0 ? (
                <>
                  This draft adds <b>{later.toFixed(2)}</b> thin picks to the rest of the series.
                </>
              ) : (
                'This draft costs you nothing later.'
              )}
              {missing > 0 && missing < draft.length && ` ${missing} still empty.`}
            </p>
            <div>
              <Button onClick={() => record(true)} disabled={missing === draft.length}>
                {names.team(plan.team)} won
              </Button>
              <Button look="outline" onClick={() => record(false)} disabled={missing === draft.length}>
                {names.team(plan.against)} won
              </Button>
            </div>
          </footer>
        </>
      )}
    </section>
  )
}
