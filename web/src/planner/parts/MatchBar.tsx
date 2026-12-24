import { ClockCounterClockwiseIcon, LinkSimpleIcon, SwapIcon, XIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { shortDate } from '@/lib/format'
import { Picker } from '@/ui/Picker'
import { Segmented } from '@/ui/Segmented'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import { flipSides } from '../state/entries'
import { PLANNING_AHEAD } from '../state/usePlan'
import styles from './MatchBar.module.css'

const ACTIVE_DAYS = 420
const LENGTHS = [
  { value: 3, label: 'Best of 3' },
  { value: 5, label: 'Best of 5' },
]

export const MatchBar = () => {
  const { directory, names, plan, update, busy } = usePlanner()
  const [copied, setCopied] = useState(false)
  const replay = directory.series.find(({ index }) => index === plan.series)

  const options = useMemo(() => {
    const newest = Math.max(...directory.teams.map(({ lastDay }) => lastDay))
    return directory.teams
      .filter(({ lastDay, games }) => newest - lastDay < ACTIVE_DAYS && games >= 5)
      .map(({ id, games }) => ({ id, name: names.team(id), note: `${games} games` }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [directory, names])

  const change = (key: 'team' | 'against') => (id: number) => {
    const other = key === 'team' ? 'against' : 'team'
    const clash = plan[other] === id
    update({ [key]: id, ...(clash ? { [other]: plan[key] } : {}), series: PLANNING_AHEAD, swaps: {} })
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <header className={styles.bar}>
      <div className={styles.match}>
        <Picker value={plan.team} options={options} label="Your team" onPick={change('team')} display={names.team(plan.team)} />
        <Tooltip label="Swap sides and see their problem">
          <button className={styles.icon} aria-label="Swap sides" onClick={() => update({ team: plan.against, against: plan.team, swaps: {}, games: flipSides(plan.games) })}>
            <SwapIcon weight="bold" />
          </button>
        </Tooltip>
        <Picker value={plan.against} options={options} label="Opponent" onPick={change('against')} display={names.team(plan.against)} />
      </div>
      <div className={styles.settings}>
        {replay ? (
          <span className={styles.replay}>
            <ClockCounterClockwiseIcon weight="bold" />
            Before {shortDate(replay.day)}
            <Tooltip label="Go back to planning ahead">
              <button aria-label="Leave the replay" onClick={() => update({ series: PLANNING_AHEAD })}>
                <XIcon weight="bold" />
              </button>
            </Tooltip>
          </span>
        ) : (
          <Segmented value={plan.bestOf} options={LENGTHS} label="Series length" onChange={(bestOf) => update({ bestOf })} />
        )}
        <Tooltip label={copied ? 'Copied' : 'Copy a link to this plan'}>
          <button className={styles.icon} aria-label="Copy link" onClick={() => void copyLink()}>
            <LinkSimpleIcon weight="bold" />
          </button>
        </Tooltip>
      </div>
      <i className={`${styles.progress} ${busy ? styles.busy : ''}`} aria-hidden="true" />
    </header>
  )
}
