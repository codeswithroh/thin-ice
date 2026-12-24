import type { FixtureView, ForecastView } from '@engine'
import { ArrowRightIcon, WarningIcon } from '@phosphor-icons/react'
import { DAY_MS, localTime } from '@/lib/format'
import { lateRisk } from '@/lib/forecasts'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import styles from './FixtureCard.module.css'

type FixtureCardProps = { fixture: FixtureView; forecast?: ForecastView; onOpen: (team: number, against: number) => void }

const FULL_BAR = 2.5

export const FixtureCard = ({ fixture, forecast, onOpen }: FixtureCardProps) => {
  const { names, teams } = usePlanner()
  const risks = forecast?.expected.map(lateRisk) ?? []
  const worse = Math.max(...risks)

  return (
    <article className={styles.card}>
      <header>
        <time dateTime={new Date(fixture.day * DAY_MS).toISOString()}>{localTime(fixture.day)}</time>
        <span>Best of {fixture.bestOf}</span>
      </header>
      {fixture.teams.map((team, side) => {
        const against = fixture.teams[1 - side]
        const expected = forecast?.expected[side]
        return (
          <Tooltip key={team} label={expected ? `Thin picks expected: ${expected.map((count, game) => `game ${game + 1}, ${count.toFixed(1)}`).join('; ')}` : 'Working it out'}>
            <button className={risks[side] === worse && risks[0] !== risks[1] ? styles.worse : ''} aria-label={`Plan for ${names.team(team)} against ${names.team(against)}`} onClick={() => onOpen(team, against)}>
              <span className={styles.name}>
                {names.team(team)}
                {!teams.get(team)?.current && <WarningIcon weight="bold" aria-label="2027 lineup not confirmed yet" />}
              </span>
              <span className={`${styles.bars} ${expected ? '' : styles.waiting}`} aria-hidden="true">
                {Array.from({ length: fixture.bestOf }, (_, game) => (
                  <i key={game} style={{ height: `${expected ? Math.max(6, Math.min(1, expected[game] / FULL_BAR) * 100) : 30}%` }} />
                ))}
              </span>
              <b>{expected ? lateRisk(expected).toFixed(1) : ''}</b>
              <ArrowRightIcon className={styles.go} weight="bold" />
            </button>
          </Tooltip>
        )
      })}
    </article>
  )
}
