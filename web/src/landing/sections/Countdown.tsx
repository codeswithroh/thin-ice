import { useRef, useState, type RefObject } from 'react'
import { clamp, percent } from '@/lib/format'
import { study } from '@/lib/study'
import { sectionProgress, useProgress } from '@/motion/smoothScroll'
import styles from './Countdown.module.css'

type CountdownProps = { progress: RefObject<number> }

const GAMES = study.thinByGame
const CHAMPIONS_PER_GAME = 10

export const Countdown = ({ progress }: CountdownProps) => {
  const section = useRef<HTMLElement>(null)
  const [game, setGame] = useState(0)

  useProgress(section, sectionProgress, (value) => {
    const position = clamp((value + 0.08) / 1.02) * GAMES.length
    progress.current = position
    setGame(Math.min(GAMES.length - 1, Math.floor(position)))
  })

  const current = GAMES[game]
  return (
    <section ref={section} id="games" className={styles.section} aria-label="How champion pools thin out over a series">
      <div className={styles.pin}>
        <div className={styles.game}>
          <span>Game</span>
          <span className={styles.reel}>
            <span style={{ transform: `translateY(${-game}em)` }}>
              {GAMES.map((entry) => (
                <b key={entry.game}>{entry.game}</b>
              ))}
            </span>
          </span>
        </div>
        <div className={styles.reading}>
          <strong key={game}>{percent(current.shareWithTwo)}</strong>
          <p>of teams have two or more players on a champion they have barely played.</p>
          <div className={styles.meter} aria-hidden="true">
            {GAMES.map((entry, index) => (
              <i key={entry.game} className={index <= game ? styles.passed : ''} style={{ height: `${entry.shareWithTwo * 100}%` }} />
            ))}
          </div>
          <small>
            {game * CHAMPIONS_PER_GAME} champions already used. “Barely played” means under five pro games since January 2025.
          </small>
        </div>
      </div>
    </section>
  )
}
