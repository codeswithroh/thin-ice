import type { ForecastView, SeriesView } from '@engine'
import { ForecastTrack } from '@/charts/ForecastTrack'
import { tallyOf } from '@/lib/forecasts'
import { shortDate } from '@/lib/format'
import { usePlanner } from '../state/PlannerContext'
import styles from './PlayedSeries.module.css'

type PlayedSeriesProps = { series: SeriesView[]; forecasts: (ForecastView | undefined)[]; onOpen: (series: SeriesView) => void }

const MOST = 18

export const PlayedSeries = ({ series, forecasts, onOpen }: PlayedSeriesProps) => {
  const { names } = usePlanner()
  return (
    <ul className={styles.list}>
      {series.map((entry, index) => {
        const forecast = forecasts[index]
        const tally = forecast && tallyOf(forecast)
        const [first, second] = entry.teams.map(names.team)
        return (
          <li key={entry.index}>
            <button onClick={() => onOpen(entry)} aria-label={`Open ${first} against ${second}`}>
              <time>{shortDate(entry.day)}</time>
              <span className={styles.match}>
                {first} <b>{entry.wins.join('–')}</b> {second}
              </span>
              {tally ? <ForecastTrack forecast={tally.forecast} drafted={tally.drafted} most={Math.max(MOST, tally.drafted)} /> : <i className={styles.waiting} />}
              <span className={styles.numbers}>{tally && `${tally.forecast.toFixed(1)} / ${tally.drafted}`}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
