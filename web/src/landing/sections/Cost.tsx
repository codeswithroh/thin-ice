import { useState } from 'react'
import { ExperienceChart } from '@/charts/ExperienceChart'
import { study, THIN_COST, THIN_COST_HIGH, THIN_COST_LOW } from '@/lib/study'
import { RisingText } from '@/motion/RisingText'
import styles from './Cost.module.css'

const COUNTS = [0, 1, 2, 3]

export const Cost = () => {
  const [count, setCount] = useState(1)
  const chance = 50 - count * THIN_COST
  return (
    <section id="cost" className={styles.section}>
      <RisingText className={styles.title} text="Each unfamiliar pick comes with *3.4 fewer points* of win chance, *once_the_series_goes_long*" />
      <div className={styles.body}>
        <ExperienceChart />
        <div className={styles.side}>
          <p>
            In games one and two we found no effect. From game three on, across {study.late.games} games between experienced line-ups, teams with one more unfamiliar pick than their opponent won less often.
          </p>
          <div className={styles.trial} data-live>
            <span>Extra unfamiliar picks in your draft</span>
            <div className={styles.counts} role="radiogroup" aria-label="Extra unfamiliar picks">
              {COUNTS.map((value) => (
                <button key={value} role="radio" aria-checked={value === count} onClick={() => setCount(value)}>
                  {value}
                </button>
              ))}
            </div>
            <div className={styles.outcome}>
              <strong>{chance.toFixed(1)}%</strong>
              <span>instead of 50% in an even game</span>
            </div>
            <div className={styles.range} aria-hidden="true">
              <i style={{ left: `${50 - count * THIN_COST_HIGH}%`, right: `${50 + count * THIN_COST_LOW}%` }} />
              <b style={{ left: `${chance}%` }} />
            </div>
            <small>
              95% range per pick: {THIN_COST_LOW.toFixed(1)} to {THIN_COST_HIGH.toFixed(1)} points. This is a pattern in results, and it can’t prove the pick caused the loss.
            </small>
          </div>
        </div>
      </div>
    </section>
  )
}
