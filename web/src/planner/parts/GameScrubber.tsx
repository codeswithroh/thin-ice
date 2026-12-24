import { PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { percent } from '@/lib/format'
import { Tooltip } from '@/ui/Tooltip'
import styles from './GameScrubber.module.css'

type GameScrubberProps = { game: number; games: number; reach: number[]; onChange: (game: number) => void }

const STEP_MS = 1300

export const GameScrubber = ({ game, games, reach, onChange }: GameScrubberProps) => {
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const step = setTimeout(() => (game + 1 < games ? onChange(game + 1) : setPlaying(false)), STEP_MS)
    return () => clearTimeout(step)
  }, [playing, game, games, onChange])

  const toggle = () => {
    if (!playing && game === games - 1) onChange(0)
    setPlaying(!playing)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (step) onChange(Math.min(games - 1, Math.max(0, game + step)))
  }

  return (
    <div className={styles.scrubber} onKeyDown={onKeyDown}>
      <Tooltip label={playing ? 'Pause' : 'Play the series from game one'}>
        <button className={styles.play} onClick={toggle} aria-label={playing ? 'Pause' : 'Play the series'}>
          {playing ? <PauseIcon weight="fill" /> : <PlayIcon weight="fill" />}
        </button>
      </Tooltip>
      <div className={styles.games} role="radiogroup" aria-label="Game in the series">
        <i className={styles.thumb} style={{ width: `${100 / games}%`, translate: `${game * 100}% 0` }} />
        {Array.from({ length: games }, (_, index) => (
          <Tooltip key={index} label={reach[index] < 1 ? `${percent(reach[index])} chance the series gets here` : 'Always played'}>
            <button
              role="radio"
              aria-checked={index === game}
              tabIndex={index === game ? 0 : -1}
              onClick={() => {
                setPlaying(false)
                onChange(index)
              }}
            >
              <span>Game</span> {index + 1}
            </button>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}
