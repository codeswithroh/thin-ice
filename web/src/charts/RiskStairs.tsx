import { ChampionTile } from '@/ui/ChampionTile'
import { Tooltip } from '@/ui/Tooltip'
import styles from './RiskStairs.module.css'

export type Stair = { key: string; player: string; champion: string; experience: number; saved: number }

type RiskStairsProps = { start: number; stairs: Stair[]; active?: number; onHover?: (index: number | undefined) => void; inverse?: boolean }

const TOP_SHARE = 88

export const RiskStairs = ({ start, stairs, active, onHover, inverse = false }: RiskStairsProps) => {
  let level = start
  const height = (value: number) => `${(value / start) * TOP_SHARE}%`
  return (
    <div className={`${styles.chart} ${inverse ? styles.inverse : ''}`} role="img" aria-label={`Expected thin picks fall from ${start.toFixed(1)} to ${(start - stairs.reduce((total, stair) => total + stair.saved, 0)).toFixed(1)}`}>
      <div className={styles.step}>
        <div className={styles.bar} style={{ height: height(start) }}>
          <b>{start.toFixed(1)}</b>
        </div>
      </div>
      {stairs.map((stair, index) => {
        const before = level
        level -= stair.saved
        return (
          <Tooltip key={stair.key} label={`${stair.player} on ${stair.champion}: ${stair.experience} pro games so far. Learning it removes ${stair.saved.toFixed(2)} expected thin picks.`}>
            <div className={`${styles.step} ${active === index ? styles.active : ''}`} onPointerEnter={() => onHover?.(index)} onPointerLeave={() => onHover?.(undefined)} tabIndex={0}>
              <div className={styles.cut} style={{ bottom: height(level), height: height(before - level) }} />
              <div className={styles.bar} style={{ height: height(level) }}>
                <ChampionTile name={stair.champion} size={30} />
              </div>
            </div>
          </Tooltip>
        )
      })}
    </div>
  )
}
