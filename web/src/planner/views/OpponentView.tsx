import { ProhibitIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { ThinLines } from '@/charts/ThinLines'
import { percent } from '@/lib/format'
import { ROLES } from '@/lib/game'
import { ChampionTile } from '@/ui/ChampionTile'
import { Picker } from '@/ui/Picker'
import { Tooltip } from '@/ui/Tooltip'
import { GameScrubber } from '../parts/GameScrubber'
import { Rink } from '../parts/Rink'
import { usePlanner } from '../state/PlannerContext'
import type { ReadyViewProps } from './types'
import styles from './OpponentView.module.css'

const LISTED = 5
const MIN_GAMES = 5

export const OpponentView = ({ brief }: ReadyViewProps) => {
  const { names, players, plan, update } = usePlanner()
  const [first] = brief.squeezes
  const [chosenGame, setGame] = useState(brief.bestOf - 1)
  const [role, setRole] = useState(first.role)
  const [removed, setRemoved] = useState(0)
  const game = Math.min(chosenGame, brief.bestOf - 1)
  const { seats, bans } = brief.sides[1]
  const seat = seats[role]
  const squeeze = brief.squeezes.find((entry) => entry.role === role) ?? first
  const depth = Math.min(removed, squeeze.champions.length)
  const thinOf = (index: number) => (index === role ? squeeze.thinByStep[depth] : seats[index].thin)
  const skaters = seats.map(({ player }, index) => ({ key: player, name: names.player(player), thin: thinOf(index)[game] }))
  const select = (index: number) => {
    setRole(index)
    setRemoved(0)
  }
  const replacements = [...players.values()].filter((entry) => entry.role === role && entry.games >= MIN_GAMES).map(({ id, name, team, games }) => ({ id, name, note: `${names.team(team)}, ${games}` }))
  const peak = Math.max(0.01, ...seat.champions.slice(0, LISTED).flatMap(({ byGame }) => byGame))
  const lines = [
    { key: 'before', name: 'As they are', thin: squeeze.thinByStep[0] },
    { key: 'after', name: 'Squeezed', thin: squeeze.thinByStep[depth] },
  ]

  return (
    <section className={styles.view}>
      <div className={styles.stage}>
        <Rink skaters={skaters} selected={role} onSelect={select} label={`${names.team(plan.against)} in game ${game + 1}`} />
        <h1>
          Push <em>{names.team(plan.against)}</em> onto thin ice
        </h1>
        <div className={styles.controls}>
          <GameScrubber game={game} games={brief.bestOf} reach={brief.reach} onChange={setGame} />
        </div>
      </div>
      <div className={styles.lower}>
        <div className={styles.squeeze}>
          <div className={styles.who}>
            <Picker value={seat.player} options={replacements} label={`Swap in another ${ROLES[role].toLowerCase()}`} onPick={(player) => update({ swaps: { ...plan.swaps, [ROLES.length + role]: player } })} display={names.player(seat.player)} />
            <span>{ROLES[role]}</span>
          </div>
          <p>Ban or pick these from game 3 on. Each one leaves {names.player(seat.player)} less to fall back on.</p>
          <div className={styles.targets}>
            {squeeze.champions.map((champion, index) => {
              const struck = index < depth
              return (
                <Tooltip key={champion} label={struck ? 'Give it back' : `Take away the first ${index + 1 === 1 ? 'one' : index + 1}`}>
                  <button aria-pressed={struck} aria-label={`Take away ${names.champion(champion)}`} onClick={() => setRemoved(struck ? index : index + 1)}>
                    <ChampionTile name={names.champion(champion)} size={78} tone={struck ? 'gone' : 'plain'} />
                    {struck && <ProhibitIcon weight="bold" />}
                    <span>{names.champion(champion)}</span>
                  </button>
                </Tooltip>
              )
            })}
            {!squeeze.champions.length && <p>Nothing to take. They have no settled champions left to lose.</p>}
          </div>
          <div className={styles.effect}>
            <strong>{percent(squeeze.thinByStep[depth][brief.bestOf - 1])}</strong>
            <span>
              chance of a thin pick in game {brief.bestOf}
              {depth > 0 && `, up from ${percent(squeeze.thinByStep[0][brief.bestOf - 1])}`}
            </span>
          </div>
        </div>
        <div className={styles.lines}>
          <h2>Before and after</h2>
          <ThinLines lines={depth ? lines : lines.slice(0, 1)} games={brief.bestOf} focus={depth ? 'after' : 'before'} />
        </div>
        <div className={styles.habits}>
          <h2>Likeliest picks</h2>
          <ul>
            {seat.champions.slice(0, LISTED).map((champion) => (
              <li key={champion.champion}>
                <ChampionTile name={names.champion(champion.champion)} size={38} />
                <span>{names.champion(champion.champion)}</span>
                <i>
                  {champion.byGame.slice(0, brief.bestOf).map((chance, index) => (
                    <Tooltip key={index} label={`Game ${index + 1}: ${percent(chance)}`}>
                      <b className={index === game ? styles.now : ''} style={{ height: `${Math.max(6, (chance / peak) * 100)}%` }} />
                    </Tooltip>
                  ))}
                </i>
              </li>
            ))}
          </ul>
          <h2>Their usual bans</h2>
          <div className={styles.bans}>
            {bans.map((champion) => (
              <Tooltip key={champion} label={names.champion(champion)}>
                <span tabIndex={0}>
                  <ChampionTile name={names.champion(champion)} size={42} />
                </span>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
