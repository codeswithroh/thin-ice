import { useState } from 'react'
import { percent } from '@/lib/format'
import { useWidth } from './useWidth'
import styles from './ThinLines.module.css'

export type ThinLine = { key: string; name: string; thin: number[] }

type ThinLinesProps = { lines: ThinLine[]; games: number; focus?: string; onFocus?: (key: string) => void }

const HEIGHT = 230
const PAD = { top: 18, right: 92, bottom: 28, left: 6 }

const spreadLabels = (lines: ThinLine[], place: (value: number) => number, last: number) => {
  const sorted = lines.map((line) => ({ key: line.key, y: place(line.thin[last]) })).sort((a, b) => a.y - b.y)
  sorted.forEach((label, index) => {
    if (index) label.y = Math.max(label.y, sorted[index - 1].y + 17)
  })
  return new Map(sorted.map(({ key, y }) => [key, y]))
}

export const ThinLines = ({ lines, games, focus, onFocus }: ThinLinesProps) => {
  const [ref, width] = useWidth<HTMLDivElement>(480)
  const [hover, setHover] = useState<string>()
  const active = hover ?? focus ?? lines[0]?.key
  const last = games - 1
  const x = (game: number) => PAD.left + (game / last) * (width - PAD.left - PAD.right)
  const y = (value: number) => PAD.top + (1 - value) * (HEIGHT - PAD.top - PAD.bottom)
  const labels = spreadLabels(lines, y, last)
  return (
    <div ref={ref} className={styles.chart}>
      <svg width={width} height={HEIGHT} role="img" aria-label="Chance of a thin pick in each game, by player">
        {[0, 0.5, 1].map((tick) => (
          <line key={tick} className={styles.rule} x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} />
        ))}
        {Array.from({ length: games }, (_, game) => (
          <text key={game} className={styles.tick} x={x(game)} y={HEIGHT - 6} textAnchor={game ? 'middle' : 'start'}>
            G{game + 1}
          </text>
        ))}
        {lines.map(({ key, name, thin }) => {
          const points = thin.slice(0, games)
          const path = points.map((value, game) => `${game ? 'L' : 'M'}${x(game)} ${y(value)}`).join('')
          return (
            <g key={key} className={key === active ? styles.active : styles.line} onPointerEnter={() => setHover(key)} onPointerLeave={() => setHover(undefined)} onClick={() => onFocus?.(key)}>
              <path className={styles.hit} d={path} />
              <path d={path} />
              {key === active &&
                points.map((value, game) => (
                  <g key={game}>
                    <circle cx={x(game)} cy={y(value)} r="4.500" />
                    <text x={x(game)} y={y(value) - 10} textAnchor={game ? 'middle' : 'start'}>
                      {percent(value)}
                    </text>
                  </g>
                ))}
              <text className={styles.name} x={width - PAD.right + 14} y={(labels.get(key) ?? 0) + 5}>
                {name}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
