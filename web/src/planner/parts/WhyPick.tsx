import type { PracticeStep, SeatView, SourcesView } from '@engine'
import { motion } from 'motion/react'
import { CutBars } from '@/charts/CutBars'
import { OpenGrid } from '@/charts/OpenGrid'
import { percent, plural } from '@/lib/format'
import { BLOCK_GAMES, isThin } from '@/lib/game'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import styles from './WhyPick.module.css'

type WhyPickProps = { step: PracticeStep; seat: SeatView; bestOf: number }

const COMFORT_ROWS = 4
const SPRING = { type: 'spring', stiffness: 300, damping: 36 } as const

const SOURCES: { key: keyof SourcesView; label: string; note: string }[] = [
  { key: 'worldwide', label: 'Pro play right now', note: 'How often this role plays it across every league, counting the last few weeks most.' },
  { key: 'region', label: 'Their own region', note: 'How often it is played in the region this player last competed in.' },
  { key: 'recent', label: 'Their recent games', note: 'What this player picked over the last few weeks.' },
  { key: 'habit', label: 'Their older habits', note: 'What this player picked over the past year.' },
]

export const WhyPick = ({ step, seat, bestOf }: WhyPickProps) => {
  const { names } = usePlanner()
  const player = names.player(step.player)
  const champion = names.champion(step.champion)
  const last = bestOf - 1
  const comfort = seat.champions
    .filter(({ experience, scrims }) => !isThin(experience + scrims))
    .sort((a, b) => b.byGame[0] - a.byGame[0])
    .slice(0, COMFORT_ROWS)
  const suggested = seat.champions.filter((entry) => entry.champion === step.champion)
  const rows = [...comfort, ...suggested].map((entry) => ({
    key: entry.champion,
    champion: names.champion(entry.champion),
    experience: entry.experience + entry.scrims,
    open: entry.open,
    suggested: entry.champion === step.champion,
  }))
  return (
    <section className={styles.why} aria-live="polite" aria-label={`Why ${champion} for ${player}`}>
      <h2>
        Why {champion} <em>for {player}</em>
      </h2>
      <div className={styles.open}>
        <h3>What’s still open</h3>
        <p>
          {comfort.length ? `${player}’s settled champions run out as the series goes on. ${champion} is still there in game ${bestOf} ${percent(suggested[0]?.open[last] ?? 0)} of the time.` : `${player} has no settled champions left to fall back on.`}
        </p>
        <OpenGrid rows={rows} games={bestOf} />
      </div>
      <div className={styles.sources}>
        <h3>Where the forecast comes from</h3>
        <ul>
          {SOURCES.map(({ key, label, note }) => (
            <li key={key}>
              <Tooltip block label={note}>
                <div tabIndex={0} role="note">
                  <span>{label}</span>
                  <b>{percent(step.sources[key])}</b>
                  <i>
                    <motion.s animate={{ width: `${step.sources[key] * 100}%` }} transition={SPRING} />
                  </i>
                </div>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.change}>
        <h3>What {plural(BLOCK_GAMES, 'scrim')} would change</h3>
        <p>{player}’s chance of a thin pick, if those scrims count like games played.</p>
        <CutBars before={step.thinBefore} after={step.thinAfter} games={bestOf} />
      </div>
    </section>
  )
}
