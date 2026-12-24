import type { CSSProperties } from 'react'
import { championArt, championInitials } from '@/lib/champions'
import styles from './ChampionTile.module.css'

type Tone = 'plain' | 'thin' | 'gone'

type ChampionTileProps = { name: string; size?: number; tone?: Tone; className?: string }

export const ChampionTile = ({ name, size = 44, tone = 'plain', className = '' }: ChampionTileProps) => {
  const art = championArt(name)
  return (
    <span className={`${styles.tile} ${styles[tone]} ${className}`} style={{ '--size': `${size}px` } as CSSProperties}>
      {art ? <img src={art} alt={name} width={112} height={112} loading="lazy" decoding="async" draggable={false} /> : <span aria-label={name}>{championInitials(name)}</span>}
    </span>
  )
}
