import { ArrowRightIcon } from '@phosphor-icons/react'
import type { CSSProperties } from 'react'
import { plural, sum } from '@/lib/format'
import { isThin, LATE_FROM, ROLES } from '@/lib/game'
import { Button } from '@/ui/Button'
import { Tooltip } from '@/ui/Tooltip'
import { NO_PICK, type GameEntry } from '../state/entries'
import { usePlanner } from '../state/PlannerContext'
import styles from './SeriesRecap.module.css'

type SeriesRecapProps = { games: GameEntry[]; experience: (seat: number, champion: number) => number }

export const SeriesRecap = ({ games, experience }: SeriesRecapProps) => {
  const { names, plan, goTo } = usePlanner()
  const seats = (side: number) => ROLES.map((_, role) => side * ROLES.length + role)
  const thinIn = ({ picks }: GameEntry, side: number) => seats(side).filter((seat) => picks[seat] !== NO_PICK && isThin(experience(seat, picks[seat])))
  const rows = [plan.team, plan.against].map((team, side) => ({ name: names.team(team), counts: games.map((game) => thinIn(game, side).length) }))

  return (
    <div className={styles.recap}>
      <div className={styles.chart} style={{ '--games': games.length } as CSSProperties}>
        <h2>Thin picks, game by game</h2>
        {rows.map(({ name, counts }) => (
          <div key={name} className={styles.row}>
            <b>{name}</b>
            {counts.map((count, game) => (
              <Tooltip key={game} label={`${name}, game ${game + 1}: ${plural(count, 'thin pick')}`}>
                <span tabIndex={0} aria-label={`Game ${game + 1}: ${count}`}>
                  {ROLES.map((role, step) => (
                    <i key={role} className={step < count ? styles.lit : ''} style={{ transitionDelay: `${(game + step) * 50}ms` }} />
                  ))}
                </span>
              </Tooltip>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.close}>
        <p>
          From game 3 on: {rows.map(({ name, counts }) => `${name} ${sum(counts.slice(LATE_FROM))}`).join(', ')}.
        </p>
        <Button onClick={() => goTo('practice')}>
          Plan the next scrims <ArrowRightIcon weight="bold" />
        </Button>
      </div>
    </div>
  )
}
