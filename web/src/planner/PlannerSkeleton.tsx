import styles from './Planner.module.css'

export const ViewSkeleton = () => (
  <div className={styles.skeleton} role="status" aria-label="Reading the ice">
    <i className={styles.title} />
    <div className={styles.pools}>
      {[0, 1, 2, 3, 4].map((seat) => (
        <svg key={seat} viewBox="0 0 120 60" aria-hidden="true">
          {[54, 38, 22].map((radius, ring) => (
            <ellipse key={radius} cx="60" cy="30" rx={radius} ry={radius * 0.42} style={{ animationDelay: `${seat * 90 + ring * 160}ms` }} />
          ))}
        </svg>
      ))}
    </div>
    <i className={styles.bar} />
  </div>
)

export const PlannerSkeleton = () => (
  <div className={styles.planner}>
    <div className={styles.railGhost} />
    <div className={styles.column}>
      <div className={styles.barGhost} />
      <main className={styles.main}>
        <ViewSkeleton />
      </main>
    </div>
  </div>
)
