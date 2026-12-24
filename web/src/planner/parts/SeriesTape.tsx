import { useEffect, useRef } from 'react'
import { percent } from '@/lib/format'
import { isThin, ROLES } from '@/lib/game'
import { ChampionTile } from '@/ui/ChampionTile'
import { NO_PICK, type GameEntry } from '../state/entries'
import { usePlanner } from '../state/PlannerContext'
import styles from './SeriesTape.module.css'

type Experience = (seat: number, champion: number) => number

type SeriesTapeProps = { experience: Experience; games: GameEntry[]; bestOf: number; reach: number[]; draft: number[]; decided: boolean }

const Picks = ({ picks, experience }: { picks: number[]; experience: Experience }) => {
  const { names } = usePlanner()
  return (
    <div className={styles.picks}>
      {[0, 1].map((side) => (
        <div key={side}>
          {picks.slice(side * ROLES.length, (side + 1) * ROLES.length).map((champion, role) => (champion === NO_PICK ? <i key={role} /> : <ChampionTile key={role} name={names.champion(champion)} size={30} tone={isThin(experience(side * ROLES.length + role, champion)) ? 'thin' : 'plain'} />))}
        </div>
      ))}
    </div>
  )
}

export const SeriesTape = ({ experience, games, bestOf, reach, draft, decided }: SeriesTapeProps) => {
  const tape = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const list = tape.current
    const card = list?.children[Math.min(games.length, bestOf - 1)] as HTMLElement | undefined
    if (list && card) list.scrollTo({ left: card.offsetLeft - list.offsetLeft, behavior: 'smooth' })
  }, [games.length, bestOf])

  return (
    <ol ref={tape} className={styles.tape} style={{ '--games': bestOf } as React.CSSProperties}>
      {Array.from({ length: bestOf }, (_, index) => {
        const played = games[index]
        const current = index === games.length && !decided
        const note = played ? (played.won ? 'Won' : 'Lost') : current ? 'Next' : decided ? 'Not played' : `${percent(reach[index])} likely`
        return (
          <li key={index} className={played ? styles.played : current ? styles.current : styles.ahead} style={{ '--reach': decided ? 0 : reach[index] } as React.CSSProperties}>
            <span>
              Game {index + 1} <b>{note}</b>
            </span>
            <Picks experience={experience} picks={played?.picks ?? (current ? draft : Array(draft.length).fill(NO_PICK))} />
          </li>
        )
      })}
    </ol>
  )
}
