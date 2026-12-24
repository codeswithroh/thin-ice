import { CrosshairSimpleIcon } from '@phosphor-icons/react'
import { isThin, ROLES } from '@/lib/game'
import { plural } from '@/lib/format'
import { ChampionTile } from '@/ui/ChampionTile'
import styles from './DraftBoard.module.css'

export type DraftColumn = { role: number; player: string; champion: string; experience: number; flag?: string }

const DEEP = 20
const SURFACE = 0.6

export const DraftBoard = ({ columns }: { columns: DraftColumn[] }) => (
  <div className={styles.columns}>
    {columns.map(({ role, player, champion, experience, flag }) => (
      <div key={role} className={styles.column}>
        <div className={styles.shaft}>
          <div className={`${styles.ice} ${isThin(experience) ? styles.thin : ''}`} style={{ height: `${Math.min(1, (experience + SURFACE) / DEEP) * 100}%` }}>
            <span className={styles.rider}>
              <ChampionTile key={champion} name={champion} size={74} tone={isThin(experience) ? 'thin' : 'plain'} className={styles.portrait} />
            </span>
          </div>
        </div>
        <b>{player}</b>
        <span>
          <span className="visually-hidden">{ROLES[role]}: </span>
          {champion}, {plural(experience, 'game')}
        </span>
        <span className={styles.flag}>
          {flag && (
            <>
              <CrosshairSimpleIcon weight="bold" /> {flag}
            </>
          )}
        </span>
      </div>
    ))}
  </div>
)
