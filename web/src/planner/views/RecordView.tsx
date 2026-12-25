import { ArrowRightIcon, ClockCounterClockwiseIcon } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Calibration } from '@/charts/Calibration'
import { DraftBoard } from '@/charts/DraftBoard'
import { percent, shortDate } from '@/lib/format'
import { isThin } from '@/lib/game'
import { study } from '@/lib/study'
import { Button } from '@/ui/Button'
import { Segmented } from '@/ui/Segmented'
import { usePlanner } from '../state/PlannerContext'
import { PLANNING_AHEAD } from '../state/usePlan'
import type { ReadyViewProps } from './types'
import styles from './RecordView.module.css'

const SHOWN = 24

const NoRecord = () => {
  const { directory, names, plan, update } = usePlanner()
  const latest = directory.series.at(-1)
  return (
    <section className={styles.view}>
      <h1>
        No pro series <em>for {names.team(plan.team)}</em>
      </h1>
      <p>Records come from pro matches. Replay one to see how the forecast held up.</p>
      {latest && (
        <Button className={styles.replay} onClick={() => update({ series: latest.index, team: latest.teams[0], against: latest.teams[1], swaps: {} })}>
          Replay {names.team(latest.teams[0])} against {names.team(latest.teams[1])} <ArrowRightIcon weight="bold" />
        </Button>
      )}
    </section>
  )
}

export const RecordView = (props: ReadyViewProps) => {
  const { teams, plan } = usePlanner()
  return teams.get(plan.team)?.own ? <NoRecord /> : <TeamRecord {...props} />
}

const TeamRecord = ({ brief }: ReadyViewProps) => {
  const { directory, names, plan, update } = usePlanner()
  const [game, setGame] = useState(0)
  const [side, setSide] = useState(0)
  const strip = useRef<HTMLDivElement>(null)

  const history = useMemo(() => directory.series.filter(({ teams }) => teams.includes(plan.team)).slice(-SHOWN).reverse(), [directory, plan.team])

  useEffect(() => {
    if (plan.series === PLANNING_AHEAD && history[0]) update({ series: history[0].index, swaps: {} })
  }, [plan.series, history, update])

  useEffect(() => setGame(Math.max(0, brief.played.length - 1)), [brief.played.length, plan.series])

  const planned = new Map(brief.plan.map((step, index) => [`${step.player}-${step.champion}`, index + 1]))
  const played = brief.played[Math.min(game, brief.played.length - 1)]
  const teams = [plan.team, plan.against]
  const late = brief.played.slice(2).flatMap(({ picks }) => picks)
  const lateThin = late.filter(({ experience }) => isThin(experience)).length
  const expected = brief.sides.flatMap(({ seats }) => seats).reduce((total, { thin }) => total + thin.slice(2, brief.played.length).reduce((all, chance) => all + chance, 0), 0)

  const columns = (played?.picks ?? []).slice(side * 5, side * 5 + 5).map((pick) => {
    const rank = side === 0 ? planned.get(`${pick.player}-${pick.champion}`) : undefined
    return {
      role: pick.role,
      player: names.player(pick.player),
      champion: names.champion(pick.champion),
      experience: pick.experience,
      flag: rank ? `No. ${rank} to scrim` : pick.forecastRank > 0 && pick.forecastRank <= 5 ? `Forecast no. ${pick.forecastRank}` : undefined,
    }
  })

  return (
    <section className={styles.view}>
      <h1>
        What we’d have said, <em>and what happened</em>
      </h1>
      <div ref={strip} className={styles.strip} role="radiogroup" aria-label={`Series played by ${names.team(plan.team)}`}>
        {history.map((entry) => {
          const own = entry.teams.indexOf(plan.team)
          return (
            <button key={entry.index} role="radio" aria-checked={entry.index === plan.series} onClick={() => update({ series: entry.index, swaps: {} })}>
              <b>
                {entry.wins[own]}–{entry.wins[1 - own]}
              </b>
              <span>{names.team(entry.teams[1 - own])}</span>
              <small>{shortDate(entry.day)}</small>
            </button>
          )
        })}
      </div>
      {brief.played.length > 0 && (
        <div className={styles.board}>
          <header>
            <Segmented value={game} options={brief.played.map(({ winner }, index) => ({ value: index, label: `Game ${index + 1} ${winner === plan.team ? 'won' : 'lost'}` }))} label="Game" onChange={setGame} />
            <Segmented value={side} options={teams.map((team, index) => ({ value: index, label: names.team(team) }))} label="Team" onChange={setSide} />
          </header>
          <DraftBoard columns={columns} />
        </div>
      )}
      <div className={styles.lower}>
        <div className={styles.score}>
          <h2>This series</h2>
          {late.length ? (
            <>
              <div className={styles.compare}>
                <div>
                  <strong>{expected.toFixed(1)}</strong>
                  <span>thin picks forecast</span>
                </div>
                <div>
                  <strong>{lateThin}</strong>
                  <span>thin picks drafted</span>
                </div>
              </div>
              <p>Both teams, from game 3 on.</p>
            </>
          ) : (
            <p>It ended before game 3, so there is nothing late to check.</p>
          )}
          <Button onClick={() => update({ view: 'practice' })}>
            Open that week’s plan <ArrowRightIcon weight="bold" />
          </Button>
          <Button look="outline" onClick={() => update({ view: 'live', games: [] })}>
            Replay it game by game
          </Button>
          <p className={styles.sealed}>
            <ClockCounterClockwiseIcon weight="bold" /> Every number here uses only games played before {shortDate(brief.day)}.
          </p>
        </div>
        <div className={styles.check}>
          <div>
            <h2>All {study.forecast.series} test series</h2>
            <p>
              When the forecast says a pick is likely to be thin, it usually is. Each dot is a group of late-series picks since March 2026. On the line means the forecast matched.
            </p>
            <p>
              Eight suggested champions covered {percent(study.forecast.teamPlan.covered)} of a team’s late thin picks. Taking the most popular unpractised champions instead covered {percent(study.forecast.teamPlan.coveredByMeta)}.
            </p>
          </div>
          <Calibration />
        </div>
      </div>
    </section>
  )
}
