import { CheckIcon, CopySimpleIcon, SnowflakeIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { RiskStairs } from '@/charts/RiskStairs'
import { plural, sum } from '@/lib/format'
import { BLOCK_GAMES, ROLES } from '@/lib/game'
import { THIN_COST } from '@/lib/study'
import { Button } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Stepper } from '@/ui/Stepper'
import { Tooltip } from '@/ui/Tooltip'
import { ScrimBook } from '../parts/ScrimBook'
import { ScrimSchedule } from '../parts/ScrimSchedule'
import { WhyPick } from '../parts/WhyPick'
import { usePlanner } from '../state/PlannerContext'
import { MAX_BLOCKS, PLANNING_AHEAD } from '../state/usePlan'
import type { ReadyViewProps } from './types'
import styles from './PracticeView.module.css'

const SPRING = { type: 'spring', stiffness: 420, damping: 38 } as const
const MAX_SKIPS = 14
const COPIED_MS = 1600

export const PracticeView = ({ brief }: ReadyViewProps) => {
  const { names, plan, update, addScrims, gamesOn } = usePlanner()
  const [hovered, setHovered] = useState<number>()
  const [asked, setAsked] = useState('')
  const [copied, setCopied] = useState(false)
  const start = sum(brief.sides[0].seats.map(({ lateThin }) => lateThin))
  const stairs = brief.plan.map((step) => ({
    key: `${step.player}-${step.champion}`,
    player: names.player(step.player),
    champion: names.champion(step.champion),
    experience: step.experience,
    saved: step.before - step.after,
  }))
  const explained = Math.max(0, stairs.findIndex(({ key }) => key === asked))
  const step = brief.plan[explained]
  const removed = sum(stairs.map(({ saved }) => saved))
  const editable = plan.series === PLANNING_AHEAD
  const copyPlan = async () => {
    const title = `${names.team(plan.team)} against ${names.team(plan.against)}, best of ${brief.bestOf}`
    const lines = stairs.map(({ player, champion, experience }, index) => `${index + 1}. ${player}: ${champion}, ${BLOCK_GAMES} scrims (${plural(experience, 'game')} so far)`)
    const drafts = brief.scrims.map(({ champions, practice }, index) => `Scrim ${index + 1}: ${champions.map((champion, role) => `${names.champion(champion)}${practice[role] ? '*' : ''}`).join(', ')}`)
    await navigator.clipboard.writeText([title, ...lines, '', ...drafts, '* to practise', '', window.location.href].join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), COPIED_MS)
  }
  const loads = brief.sides[0].seats.map((seat) => ({ player: seat.player, role: seat.role, count: brief.plan.filter((step) => step.player === seat.player).length }))
  const busiest = Math.max(1, ...loads.map(({ count }) => count))

  return (
    <section className={styles.view}>
      <header className={styles.header}>
        <h1>
          {plural(brief.plan.length, 'champion')}, <em>{removed.toFixed(1)} fewer</em> thin picks
        </h1>
        <div className={styles.budget}>
          <span>Champions to practise</span>
          <Stepper value={plan.blocks} min={1} max={MAX_BLOCKS} unit="champion" onChange={(blocks) => update({ blocks })} />
          <Tooltip label="Copy the list as text for the team chat">
            <Button onClick={() => void copyPlan()}>
              <CopySimpleIcon weight="bold" /> {copied ? 'Copied' : 'Copy plan'}
            </Button>
          </Tooltip>
        </div>
      </header>
      <div className={styles.chart}>
        <RiskStairs start={start} stairs={stairs} active={hovered} onHover={setHovered} />
        <p>
          Expected thin picks in games 3 to {brief.bestOf}, as each champion is practised. In past pro games, each extra thin pick in a late game went with {THIN_COST.toFixed(1)} fewer points of win chance.
        </p>
      </div>
      <ol className={styles.list}>
        <AnimatePresence mode="popLayout" initial={false}>
          {stairs.map((stair, index) => {
            const { role, experience, player, champion } = brief.plan[index]
            return (
              <motion.li
                key={stair.key}
                layout
                transition={SPRING}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`${hovered === index ? styles.lit : ''} ${explained === index ? styles.asked : ''}`}
                onPointerEnter={() => setHovered(index)}
                onPointerLeave={() => setHovered(undefined)}
              >
                <b className={styles.order}>{index + 1}</b>
                <ChampionTile name={stair.champion} size={62} />
                <button className={styles.ask} aria-pressed={explained === index} aria-label={`Why ${stair.champion} for ${stair.player}`} onClick={() => setAsked(stair.key)}>
                  <strong>{stair.champion}</strong>
                  <span>
                    {stair.player}, {ROLES[role].toLowerCase()}
                  </span>
                  <span>
                    {plural(experience, 'game')} so far
                  </span>
                </button>
                {editable && (
                  <Tooltip label={`Log ${BLOCK_GAMES} scrim games and update the plan`}>
                    <button className={styles.done} aria-label={`Mark ${stair.champion} for ${stair.player} as scrimmed`} onClick={() => addScrims(player, champion)}>
                      <CheckIcon weight="bold" />
                    </button>
                  </Tooltip>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ol>
      {step && <WhyPick step={step} seat={brief.sides[0].seats[step.role]} bestOf={brief.bestOf} />}
      <ScrimSchedule scrims={brief.scrims} players={brief.sides[0].seats.map(({ player }) => player)} editable={editable} />
      {editable && <ScrimBook seats={brief.sides[0].seats} />}
      <div className={styles.lower}>
        <div className={styles.loads}>
          <h2>Who does the work</h2>
          {loads.map(({ player, role, count }) => (
            <div key={role} className={styles.load}>
              <span>{names.player(player)}</span>
              <i>
                <motion.b animate={{ width: `${(count / busiest) * 100}%` }} transition={SPRING} />
              </i>
              <span>{count}</span>
            </div>
          ))}
        </div>
        <div className={styles.skips}>
          <h2>Leave these alone</h2>
          <p>Played recently, and more practice wouldn’t lower the risk.</p>
          <ul>
            {brief.skips.slice(0, MAX_SKIPS).map((skip) => (
              <li key={`${skip.player}-${skip.champion}`}>
                <Tooltip label={skip.settled ? `${names.player(skip.player)} already has ${gamesOn(skip.player, skip.experience)} on ${names.champion(skip.champion)}.` : `${names.player(skip.player)} is unlikely to need ${names.champion(skip.champion)} late in this series.`}>
                  <div tabIndex={0} role="note">
                    <ChampionTile name={names.champion(skip.champion)} size={46} />
                    <span>{names.player(skip.player)}</span>
                    {skip.settled && <SnowflakeIcon weight="fill" />}
                  </div>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
