import styles from './Challenge.module.css'

export const ChallengeSkeleton = () => (
  <div className={`${styles.page} ${styles.ghost}`} role="status" aria-label="Freezing the ice">
    <div className={styles.tray}>
      <div className={styles.tiles}>
        {Array.from({ length: 10 }, (_, index) => (
          <i key={index} style={{ animationDelay: `${index * 70}ms` }} />
        ))}
      </div>
    </div>
  </div>
)
