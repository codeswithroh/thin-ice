import type { ChampionOutlook, SeatView } from '@engine'
import { PlusIcon, ProhibitIcon, XIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { percent, plural } from '@/lib/format'
import { BLOCK_GAMES, isThin, ROLES, THIN_BELOW } from '@/lib/game'
import { Button } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Picker } from '@/ui/Picker'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import { PLANNING_AHEAD } from '../state/usePlan'
import styles from './SeatPanel.module.css'

type SeatPanelProps = { seat: SeatView; side: number; games: number; onClose: () => void }

const SHORT_LIST = 10
const DEEP = 20
const MIN_GAMES = 5

const lastPlayed = (days: number) => (days < 0 ? 'never on record' : days < 1 ? 'today' : `${plural(days, 'day')} ago`)

export const SeatPanel = ({ seat, side, games, onClose }: SeatPanelProps) => {
  const { players, teams, gamesOn, names, plan, update, checkIns, addScrims, toggleAvoid } = usePlanner()
  const [all, setAll] = useState(false)
  const isOwn = teams.get(players.get(seat.player)?.team ?? -1)?.own
  const editable = plan.series === PLANNING_AHEAD
  const listed = all ? seat.champions : seat.champions.slice(0, SHORT_LIST)
  const peak = Math.max(0.01, ...seat.champions.flatMap(({ byGame }) => byGame))

  const replacements = useMemo(
    () =>
      [...players.values()]
        .filter(({ role, games: played }) => role === seat.role && played >= MIN_GAMES)
        .map(({ id, name, team, games: played }) => ({ id, name, note: `${names.team(team)}, ${played}` })),
    [players, names, seat.role],
  )

  const swap = (player: number) => update({ swaps: { ...plan.swaps, [side * ROLES.length + seat.role]: player } })

  const row = (champion: ChampionOutlook) => {
    const name = names.champion(champion.champion)
    const total = champion.experience + champion.scrims
    const avoided = checkIns.some((entry) => entry.player === seat.player && entry.champion === champion.champion && entry.avoid)
    return (
      <li key={champion.champion} className={`${styles.row} ${avoided && editable ? styles.avoided : ''}`}>
        <ChampionTile name={name} size={42} tone={isThin(total) ? 'thin' : 'plain'} />
        <div className={styles.depth}>
          <span>{name}</span>
          <Tooltip label={`${gamesOn(seat.player, champion.experience)}${champion.scrims ? ` and ${champion.scrims} scrims` : ''}.${isOwn ? '' : ` Last played ${lastPlayed(champion.lastPlayedDaysAgo)}.`}`}>
            <div className={styles.ice}>
              <i className={isThin(total) ? styles.thin : ''} style={{ width: `${Math.min(1, total / DEEP) * 100}%` }} />
              <s style={{ left: `${(THIN_BELOW / DEEP) * 100}%` }} />
            </div>
          </Tooltip>
        </div>
        <Tooltip label={`Chance of being picked: ${champion.byGame.slice(0, games).map((chance, index) => `G${index + 1} ${percent(chance)}`).join(', ')}`}>
          <div className={styles.games}>
            {champion.byGame.slice(0, games).map((chance, index) => (
              <i key={index} style={{ height: `${Math.max(4, (chance / peak) * 100)}%` }} />
            ))}
          </div>
        </Tooltip>
        {editable && (
          <div className={styles.actions}>
            <Tooltip label={`Log ${BLOCK_GAMES} scrim games on ${name}`}>
              <button aria-label={`Log ${BLOCK_GAMES} scrims on ${name}`} onClick={() => addScrims(seat.player, champion.champion)}>
                <PlusIcon weight="bold" />
              </button>
            </Tooltip>
            <Tooltip label={avoided ? `Let ${name} back in` : `They won’t play ${name}`}>
              <button aria-label={`${avoided ? 'Allow' : 'Rule out'} ${name}`} aria-pressed={avoided} onClick={() => toggleAvoid(seat.player, champion.champion)}>
                <ProhibitIcon weight="bold" />
              </button>
            </Tooltip>
          </div>
        )}
      </li>
    )
  }

  return (
    <aside className={styles.panel} aria-label={`${names.player(seat.player)}'s champions`}>
      <header>
        <div>
          <Picker value={seat.player} options={replacements} label={`Swap in another ${ROLES[seat.role].toLowerCase()}`} onPick={swap} display={names.player(seat.player)} />
          <p>
            {ROLES[seat.role]}, {gamesOn(seat.player, seat.games)} on record
          </p>
        </div>
        <Tooltip label="Close">
          <button className={styles.close} aria-label="Close" onClick={onClose}>
            <XIcon weight="bold" />
          </button>
        </Tooltip>
      </header>
      <div className={styles.legend} aria-hidden="true">
        <span>Experience</span>
        <span>
          Game 1 to {games}
        </span>
      </div>
      <ul className={styles.list} data-lenis-prevent>
        {listed.map(row)}
      </ul>
      {seat.champions.length > SHORT_LIST && (
        <Button look="outline" onClick={() => setAll(!all)}>
          {all ? 'Show the likely ones' : `Show all ${seat.champions.length}`}
        </Button>
      )}
    </aside>
  )
}
