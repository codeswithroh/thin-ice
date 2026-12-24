import styles from './ForecastTrack.module.css'

type ForecastTrackProps = { forecast: number; drafted: number; most: number }

export const ForecastTrack = ({ forecast, drafted, most }: ForecastTrackProps) => {
  const at = (count: number) => `${(count / most) * 100}%`
  return (
    <div className={styles.track} role="img" aria-label={`${forecast.toFixed(1)} thin picks forecast, ${drafted} drafted`}>
      <i className={styles.gap} style={{ left: at(Math.min(forecast, drafted)), width: at(Math.abs(forecast - drafted)) }} />
      <i className={styles.drafted} style={{ left: at(drafted) }} />
      <i className={styles.forecast} style={{ left: at(forecast) }} />
    </div>
  )
}
