import { EraserIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { percent, sum } from '@/lib/format'
import { Tooltip } from '@/ui/Tooltip'
import { GameScrubber } from '../parts/GameScrubber'
import { Rink } from '../parts/Rink'
import { SeatPanel } from '../parts/SeatPanel'
import { usePlanner } from '../state/PlannerContext'
import { PLANNING_AHEAD } from '../state/usePlan'
import type { ReadyViewProps } from './types'
import styles from './RinkView.module.css'

const PANEL_WIDTH = 480

export const RinkView = ({ brief }: ReadyViewProps) => {
  const { names, plan, checkIns, clear } = usePlanner()
  const [chosenGame, setGame] = useState(brief.bestOf - 1)
  const [selected, setSelected] = useState<number>()
  const game = Math.min(chosenGame, brief.bestOf - 1)
  const { seats } = brief.sides[0]
  const skaters = seats.map((seat) => ({ key: seat.player, name: names.player(seat.player), thin: seat.thin[game] }))
  const thinnest = [...skaters].sort((a, b) => b.thin - a.thin)[0]
  const logged = plan.series === PLANNING_AHEAD ? checkIns.filter(({ player }) => seats.some((seat) => seat.player === player)).length : 0

  return (
    <section className={styles.view}>
      <Rink skaters={skaters} selected={selected} onSelect={(index) => setSelected(index === selected ? undefined : index)} label={`${names.team(plan.team)} in game ${game + 1}`} covered={selected === undefined ? 0 : PANEL_WIDTH} />
      <div className={`${styles.headline} ${selected === undefined ? '' : styles.aside}`}>
        <h1 key={`${thinnest.key}-${game}`}>
          {thinnest.name} is on the <em>thinnest ice</em> in game {game + 1}
        </h1>
        <Tooltip label="A thin pick is a champion the player has used in fewer than five pro games since January 2025.">
          <p tabIndex={0}>
            {sum(skaters.map(({ thin }) => thin)).toFixed(1)} thin picks expected across the five. {percent(thinnest.thin)} for {thinnest.name}.
          </p>
        </Tooltip>
      </div>
      <div className={`${styles.controls} ${selected === undefined ? '' : styles.aside}`}>
        <GameScrubber game={game} games={brief.bestOf} reach={brief.reach} onChange={setGame} />
        {logged > 0 && (
          <Tooltip label="Remove every scrim and ruled-out champion you logged">
            <button className={styles.clear} onClick={clear}>
              <EraserIcon weight="bold" /> Clear {logged} logged
            </button>
          </Tooltip>
        )}
      </div>
      {selected !== undefined && <SeatPanel key={selected} seat={seats[selected]} side={0} games={brief.bestOf} onClose={() => setSelected(undefined)} />}
    </section>
  )
}
