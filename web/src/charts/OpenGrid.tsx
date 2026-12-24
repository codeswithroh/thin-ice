import type { CSSProperties } from 'react'
import { percent } from '@/lib/format'
import { isThin } from '@/lib/game'
import { ChampionTile } from '@/ui/ChampionTile'
import { Tooltip } from '@/ui/Tooltip'
import styles from './OpenGrid.module.css'

export type OpenRow = { key: number; champion: string; experience: number; open: number[]; suggested?: boolean }

type OpenGridProps = { rows: OpenRow[]; games: number }

export const OpenGrid = ({ rows, games }: OpenGridProps) => (
  <table className={styles.grid} style={{ '--games': games } as CSSProperties}>
    <thead>
      <tr>
        <th scope="col">
          <span>Champion</span>
        </th>
        {Array.from({ length: games }, (_, game) => (
          <th key={game} scope="col">
            G{game + 1}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map(({ key, champion, experience, open, suggested }) => (
        <tr key={key} className={suggested ? styles.suggested : ''}>
          <th scope="row">
            <ChampionTile name={champion} size={34} tone={isThin(experience) ? 'thin' : 'plain'} />
            <b>{champion}</b>
          </th>
          {open.slice(0, games).map((chance, game) => (
            <td key={game}>
              <Tooltip block label={`${champion} is still open for game ${game + 1} in ${percent(chance)} of simulated series.`}>
                <i tabIndex={0} style={{ '--open': chance } as CSSProperties}>
                  <span>{percent(chance)}</span>
                </i>
              </Tooltip>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
)
