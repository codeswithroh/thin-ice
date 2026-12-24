import type { ReactNode } from 'react'
import { useSearch } from 'wouter'
import styles from './PlannerSkeleton.module.css'
import type { View } from './state/usePlan'
import { viewIn } from './state/usePlan'

const five = [0, 1, 2, 3, 4]
const STAIRS = [100, 94, 88, 83, 79, 75, 71]

const Row = ({ look, count = 5 }: { look: string; count?: number }) => (
  <div className={look}>
    {Array.from({ length: count }, (_, index) => (
      <i key={index} />
    ))}
  </div>
)

const IceGhost = () => (
  <>
    <i className={styles.title} />
    <div className={styles.pools}>
      {five.map((seat) => (
        <svg key={seat} viewBox="0 0 120 60" aria-hidden="true">
          {[54, 38, 22].map((radius, ring) => (
            <ellipse key={radius} cx="60" cy="30" rx={radius} ry={radius * 0.42} style={{ animationDelay: `${seat * 90 + ring * 160}ms` }} />
          ))}
        </svg>
      ))}
    </div>
    <i className={styles.bar} />
  </>
)

const ScrimGhost = () => (
  <>
    <i className={styles.title} />
    <div className={styles.stairs}>
      {STAIRS.map((height) => (
        <i key={height} style={{ height: `${height}%` }} />
      ))}
    </div>
    <Row look={styles.cards} count={6} />
  </>
)

const LiveGhost = () => (
  <>
    <div className={styles.head}>
      <i className={styles.title} />
      <Row look={styles.tiles} />
    </div>
    <Row look={styles.tables} count={2} />
  </>
)

const RecordGhost = () => (
  <>
    <i className={styles.title} />
    <Row look={styles.tiles} count={7} />
    <Row look={styles.panel} />
  </>
)

const SeasonGhost = () => (
  <>
    <i className={styles.title} />
    <Row look={styles.cards} count={9} />
  </>
)

const GHOSTS: Record<View, { look: string; body: ReactNode }> = {
  rink: { look: styles.ice, body: <IceGhost /> },
  opponent: { look: styles.ice, body: <IceGhost /> },
  practice: { look: styles.sheet, body: <ScrimGhost /> },
  live: { look: styles.live, body: <LiveGhost /> },
  season: { look: styles.sheet, body: <SeasonGhost /> },
  record: { look: styles.sheet, body: <RecordGhost /> },
}

export const ViewSkeleton = () => {
  const { look, body } = GHOSTS[viewIn(useSearch())]
  return (
    <div className={`${styles.skeleton} ${look}`} role="status" aria-label="Reading the ice">
      {body}
    </div>
  )
}

export const PlannerSkeleton = () => (
  <div className={styles.planner}>
    <div className={styles.rail} />
    <div className={styles.column}>
      <div className={styles.top} />
      <ViewSkeleton />
    </div>
  </div>
)
