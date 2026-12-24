import type { ScrimView } from '@engine'
import { CheckIcon, LinkIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { plural } from '@/lib/format'
import { BLOCK_GAMES } from '@/lib/game'
import { Button } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import styles from './ScrimSchedule.module.css'

type ScrimScheduleProps = { scrims: ScrimView[]; players: number[]; editable: boolean }

export const ScrimSchedule = ({ scrims, players, editable }: ScrimScheduleProps) => {
  const { names, addScrims } = usePlanner()
  if (!scrims.length) return null
  const log = ({ champions, practice }: ScrimView) => champions.forEach((champion, role) => practice[role] && addScrims(players[role], champion))

  return (
    <div className={styles.schedule}>
      <header>
        <h2>
          {plural(scrims.length, 'scrim')} {scrims.length === 1 ? 'covers' : 'cover'} it
        </h2>
        <p>
          Everyone plays at once, so each scrim of {BLOCK_GAMES} games holds one full draft. <b>Orange</b> is practice. Blue is a comfort pick that pros draft alongside it.
        </p>
      </header>
      <ol>
        <AnimatePresence mode="popLayout" initial={false}>
          {scrims.map((scrim, index) => {
            const [first, second] = scrim.anchor.map(names.champion)
            return (
              <motion.li key={scrim.champions.join('-')} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}>
                <b className={styles.order}>Scrim {index + 1}</b>
                <div className={styles.draft}>
                  {scrim.champions.map((champion, role) => (
                    <Tooltip key={role} label={`${names.player(players[role])} on ${names.champion(champion)}, ${scrim.practice[role] ? 'to practise' : 'already settled'}`}>
                      <span tabIndex={0} className={scrim.anchor.includes(champion) ? styles.paired : ''}>
                        <ChampionTile name={names.champion(champion)} size={58} tone={scrim.practice[role] ? 'thin' : 'plain'} />
                        <span>{names.player(players[role])}</span>
                      </span>
                    </Tooltip>
                  ))}
                </div>
                <p>
                  <LinkIcon weight="bold" /> {scrim.anchorGames ? `${first} and ${second} were drafted together in ${plural(scrim.anchorGames, 'pro game')}` : `${first} and ${second} are untested together`}
                </p>
                {editable && (
                  <Tooltip label={`Log ${BLOCK_GAMES} games on each orange champion`}>
                    <Button look="light" onClick={() => log(scrim)}>
                      <CheckIcon weight="bold" /> Played
                    </Button>
                  </Tooltip>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ol>
    </div>
  )
}
