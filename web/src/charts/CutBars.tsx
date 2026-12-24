import { percent } from '@/lib/format'
import { Tooltip } from '@/ui/Tooltip'
import styles from './CutBars.module.css'

type CutBarsProps = { before: number[]; after: number[]; games: number }

const TOP_SHARE = 86

export const CutBars = ({ before, after, games }: CutBarsProps) => {
  const peak = Math.max(0.01, ...before.slice(0, games))
  const height = (value: number) => `${(Math.max(0, value) / peak) * TOP_SHARE}%`
  return (
    <ol className={styles.chart}>
      {before.slice(0, games).map((risk, game) => (
        <li key={game}>
          <Tooltip block label={`Game ${game + 1}: ${percent(risk)} without the practice, ${percent(after[game])} with it.`}>
            <div className={styles.column} tabIndex={0} role="img" aria-label={`Game ${game + 1}, from ${percent(risk)} to ${percent(after[game])}`}>
              <i className={styles.cut} style={{ bottom: height(after[game]), height: height(risk - after[game]) }}>
                <s>{percent(risk)}</s>
              </i>
              <i className={styles.bar} style={{ height: height(after[game]) }}>
                <b>{percent(after[game])}</b>
              </i>
            </div>
          </Tooltip>
          <span>G{game + 1}</span>
        </li>
      ))}
    </ol>
  )
}
