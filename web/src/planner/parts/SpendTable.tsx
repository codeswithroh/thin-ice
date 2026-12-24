import type { SeatView, SpendView } from '@engine'
import { PlusIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { percent, plural } from '@/lib/format'
import { isThin } from '@/lib/game'
import { ChampionTile } from '@/ui/ChampionTile'
import { Picker } from '@/ui/Picker'
import { Tooltip } from '@/ui/Tooltip'
import { NO_PICK } from '../state/entries'
import { usePlanner } from '../state/PlannerContext'
import styles from './SpendTable.module.css'

type SpendTableProps = {
  title: string
  seats: SeatView[]
  spending: SpendView[][]
  game: number
  bestOf: number
  draft: number[]
  taken: Set<number>
  own: boolean
  onPick: (role: number, champion: number) => void
}

const FULL_BAR = 0.35
const SETTLED_SPACES = [0, 1, 2, 3, 4]

const splitByRisk = (choices: SpendView[]) => ({
  settled: choices.filter(({ experience }) => !isThin(experience)).sort((a, b) => a.price - b.price),
  thin: choices.filter(({ experience }) => isThin(experience)),
})

const adviceFor = (name: string, { experience, price, chance }: SpendView, last: boolean) => {
  const likely = `${percent(chance)} likely next game`
  if (isThin(experience)) return `${name}: only ${plural(experience, 'pro game')}. Risky now, but it costs nothing later. ${likely}.`
  if (last) return `${name}: ${plural(experience, 'pro game')}. Nothing left to save it for. ${likely}.`
  return `${name}: ${plural(experience, 'pro game')}. Using it now adds ${price.toFixed(2)} thin picks later. ${likely}.`
}

export const SpendTable = ({ title, seats, spending, game, bestOf, draft, taken, own, onPick }: SpendTableProps) => {
  const { directory, names } = usePlanner()
  const last = game === bestOf - 1
  const free = useMemo(() => directory.champions.map((name, id) => ({ id, name, note: '' })).filter(({ id }) => !taken.has(id)).sort((a, b) => a.name.localeCompare(b.name)), [directory, taken])

  return (
    <div className={`${styles.table} ${own ? styles.own : ''}`}>
      <header>
        <h2>{title}</h2>
        <span>{last ? 'Last game, nothing to save' : 'Use now'}</span>
        <span>{!last && 'Save'}</span>
        <span className={styles.hot}>Barely played</span>
      </header>
      <ul>
        {seats.map((seat, role) => {
          const held = draft[role]
          const { settled, thin } = splitByRisk(spending[role])
          const tile = (choice: SpendView) => {
            const name = names.champion(choice.champion)
            const chosen = held === choice.champion
            return (
              <Tooltip key={choice.champion} label={adviceFor(name, choice, last)}>
                <button aria-pressed={chosen} aria-label={`${names.player(seat.player)} on ${name}`} disabled={!chosen && taken.has(choice.champion)} onClick={() => onPick(role, choice.champion)}>
                  <ChampionTile name={name} size={42} tone={isThin(choice.experience) ? 'thin' : 'plain'} />
                  <i>
                    <b style={{ width: `${Math.min(1, choice.price / FULL_BAR) * 100}%` }} />
                  </i>
                </button>
              </Tooltip>
            )
          }
          return (
            <li key={seat.player}>
              <Picker
                value={held}
                options={free}
                label={`${names.player(seat.player)}’s champion`}
                look="bare"
                onPick={(champion) => onPick(role, champion)}
                trigger={held === NO_PICK ? <i className={styles.slot}><PlusIcon weight="bold" /></i> : <ChampionTile key={held} name={names.champion(held)} size={52} className={styles.held} />}
              />
              <div className={styles.who}>
                <b>{names.player(seat.player)}</b>
                <span className={seat.thin[game] >= 0.5 ? styles.hot : ''}>{percent(seat.thin[game])} thin</span>
                <div className={styles.rest} aria-hidden="true">
                  {seat.thin.slice(game, bestOf).map((chance, index) => (
                    <i key={index} style={{ height: `${Math.max(8, chance * 100)}%` }} />
                  ))}
                </div>
              </div>
              <div className={styles.choices}>
                {SETTLED_SPACES.map((space) => (settled[space] ? tile(settled[space]) : <i key={space} className={styles.empty} />))}
              </div>
              <div className={styles.choices}>{thin.map(tile)}</div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
