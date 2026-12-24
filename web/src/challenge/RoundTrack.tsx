import type { RoundView } from '@engine'
import type { Names } from '@/engine/names'
import { percent, plural } from '@/lib/format'
import { GAMES } from '@/lib/game'
import { ChampionTile } from '@/ui/ChampionTile'
import { Tooltip } from '@/ui/Tooltip'
import styles from './RoundTrack.module.css'

export const RoundTrack = ({ rounds, names, over }: { rounds: RoundView[]; names: Names; over: boolean }) => (
  <ol className={styles.track} aria-label="Games so far">
    {GAMES.map((game) => {
      const round = rounds[game]
      return (
        <li key={game} className={`${game === rounds.length && !over ? styles.now : ''} ${round?.fell ? styles.fell : ''}`}>
          {round ? (
            <Tooltip label={`Game ${game + 1}: ${names.champion(round.champion)}, ${plural(round.experience, 'pro game')}. The risk was ${percent(round.risk)}.`}>
              <span tabIndex={0}>
                <ChampionTile name={names.champion(round.champion)} size={46} tone={round.fell ? 'thin' : 'plain'} />
              </span>
            </Tooltip>
          ) : (
            <span>{game + 1}</span>
          )}
        </li>
      )
    })}
  </ol>
)
