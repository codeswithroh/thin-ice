import type { BanView } from '@engine'
import { ProhibitIcon } from '@phosphor-icons/react'
import { percent } from '@/lib/format'
import { ChampionTile } from '@/ui/ChampionTile'
import { usePlanner } from '../state/PlannerContext'
import styles from './BanFirst.module.css'

type BanFirstProps = { bans: BanView[]; team: string; game: number; taken: Set<number> }

export const BanFirst = ({ bans, team, game, taken }: BanFirstProps) => {
  const { names } = usePlanner()
  const open = bans.filter(({ champion }) => !taken.has(champion))
  if (!open.length) return null
  return (
    <div className={styles.bans}>
      <div>
        <h2>Ban first</h2>
        <p>
          What hurts {team} most in game {game + 1}
        </p>
      </div>
      <ol>
        {open.map(({ player, champion, before, after }) => (
          <li key={`${player}-${champion}`}>
            <span className={styles.target}>
              <ChampionTile name={names.champion(champion)} size={58} />
              <ProhibitIcon weight="bold" />
            </span>
            <span>
              <b>{names.champion(champion)}</b>
              {names.player(player)}, {percent(before)} to {percent(after)} thin
              <i>
                <s style={{ width: percent(before) }} />
                <u style={{ width: percent(after - before) }} />
              </i>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
