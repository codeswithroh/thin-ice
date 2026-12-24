import { useState } from 'react'
import { study } from '@/lib/study'
import styles from './ExperienceChart.module.css'

const REACH = Math.max(...study.experience.map((step) => Math.abs(step.points)))
const signed = (value: number) => `${value > 0 ? '+' : '−'}${Math.abs(value).toFixed(1)}`

export const ExperienceChart = () => {
  const [active, setActive] = useState(1)
  return (
    <figure className={styles.figure}>
      <div className={styles.plot} role="group" aria-label="Win rate against expectation by pro games on the champion">
        {study.experience.map(({ label, points, picks }, index) => (
          <button key={label} className={`${styles.column} ${index === active ? styles.active : ''} ${points < 0 ? styles.below : styles.above}`} onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)} aria-label={`${label} games: ${signed(points)} points over ${picks} picks`}>
            <span className={styles.value}>{signed(points)}</span>
            <span className={styles.bar} style={{ height: `${(Math.abs(points) / REACH) * 41}%` }} />
          </button>
        ))}
        <div className={styles.waterline} />
      </div>
      <div className={styles.labels} aria-hidden="true">
        {study.experience.map(({ label }) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <figcaption>Earlier pro games on the champion. {study.experience[active].picks.toLocaleString()} picks in the highlighted group.</figcaption>
    </figure>
  )
}
