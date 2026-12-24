import { useState } from 'react'
import { percent } from '@/lib/format'
import { study } from '@/lib/study'
import styles from './Calibration.module.css'

const SIZE = 300
const PAD = 34
const spot = (share: number) => PAD + share * (SIZE - PAD * 1.5)
const flip = (share: number) => SIZE - spot(share)
const radius = (picks: number) => 3 + Math.sqrt(picks) * 0.42

export const Calibration = () => {
  const { bins } = study.forecast
  const [active, setActive] = useState(3)
  const bin = bins[active]
  return (
    <figure className={styles.figure}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Forecast chance of a thin pick against how often it happened">
        <line className={styles.ideal} x1={spot(0)} y1={flip(0)} x2={spot(1)} y2={flip(1)} />
        <path className={styles.axis} d={`M${spot(0)} ${flip(1)}V${flip(0)}H${spot(1)}`} />
        {[0, 0.5, 1].map((tick) => (
          <g key={tick} className={styles.tick}>
            <text x={spot(tick)} y={SIZE - 14} textAnchor="middle">{percent(tick)}</text>
            <text x={PAD - 8} y={flip(tick) + 4} textAnchor="end">{percent(tick)}</text>
          </g>
        ))}
        {bins.map(({ forecast, observed, picks }, index) => (
          <g key={forecast} className={index === active ? styles.active : styles.point} onPointerEnter={() => setActive(index)}>
            <circle className={styles.target} cx={spot(forecast)} cy={flip(observed)} r="15" />
            <circle cx={spot(forecast)} cy={flip(observed)} r={radius(picks)} />
          </g>
        ))}
      </svg>
      <figcaption>
        Forecast <b>{percent(bin.forecast)}</b>, happened <b>{percent(bin.observed)}</b> <span>({bin.picks.toLocaleString()} picks)</span>
      </figcaption>
    </figure>
  )
}
