import { ArrowClockwiseIcon, ArrowRightIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import type { Names } from '@/engine/names'
import { percent } from '@/lib/format'
import { BLOCK_GAMES } from '@/lib/game'
import { Button, LinkButton } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import type { Verdict } from './useChallenge'
import styles from './VerdictPanel.module.css'

type VerdictPanelProps = { player: string; verdict?: Verdict; names: Names; planLink: string; onScrim: (done: boolean) => void; onRetry: () => void }

export const VerdictPanel = ({ player, verdict, names, planLink, onScrim, onRetry }: VerdictPanelProps) => {
  const [scrimmed, setScrimmed] = useState(false)
  const scrims = verdict?.scrims ?? []
  const games = scrims.length * BLOCK_GAMES
  const shown = verdict && (scrimmed ? verdict.after : verdict.before)

  useEffect(() => onScrim(scrimmed), [scrimmed, onScrim])

  return (
    <div className={styles.panel}>
      <div className={styles.odds}>
        <div className={styles.meter} role="img" aria-label={verdict ? `Falls through in ${percent(verdict.before)} of series now and ${percent(verdict.after)} after scrims` : 'Replaying the series'}>
          <i className={verdict ? '' : styles.waiting} style={{ width: percent(shown ?? 0.6) }} />
          {verdict && scrimmed && <s style={{ left: percent(verdict.before) }} />}
        </div>
        <p aria-live="polite">
          <strong>{shown === undefined ? '…' : percent(shown)}</strong>
          <span>
            {scrimmed ? `After ${games} scrims, ${player} falls in this share of 200 replays with the same bans.` : `${player} falls through in this share of 200 replays with your bans.`}
          </span>
        </p>
      </div>
      <div className={styles.fix}>
        {scrims.map(({ champion }) => (
          <span key={champion} className={styles.scrim}>
            <ChampionTile name={names.champion(champion)} size={48} />
            <span>
              {names.champion(champion)}
              <small>{BLOCK_GAMES} scrims</small>
            </span>
          </span>
        ))}
        {scrimmed ? (
          <LinkButton to={planLink}>
            See the whole team’s plan <ArrowRightIcon weight="bold" />
          </LinkButton>
        ) : (
          <Button onClick={() => setScrimmed(true)} disabled={!verdict}>
            Scrim these first <ArrowRightIcon weight="bold" />
          </Button>
        )}
        <Button look="outline" onClick={onRetry}>
          <ArrowClockwiseIcon weight="bold" /> Try again
        </Button>
      </div>
      {scrimmed && <small className={styles.note}>This assumes {BLOCK_GAMES} scrims make a champion as safe as five pro games. Our data can’t test that.</small>}
    </div>
  )
}
