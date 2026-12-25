import { ClockCounterClockwiseIcon, LinkSimpleIcon, PencilSimpleIcon, SwapIcon, XIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { shortDate } from '@/lib/format'
import { ownTeam } from '@/lib/ownTeams'
import type { OwnTeam } from '@/lib/teamCode'
import { Picker } from '@/ui/Picker'
import { Segmented } from '@/ui/Segmented'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import { flipSides } from '../state/entries'
import { PLANNING_AHEAD } from '../state/usePlan'
import styles from './MatchBar.module.css'
import { TeamEditor } from './TeamEditor'

type Side = 'team' | 'against'

const ACTIVE_DAYS = 420
const MISSING_TEAM = -1
const LENGTHS = [
  { value: 3, label: 'Best of 3' },
  { value: 5, label: 'Best of 5' },
]

export const MatchBar = () => {
  const { directory, names, teams, plan, update, busy } = usePlanner()
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState<{ side: Side; team?: OwnTeam }>()
  const replay = directory.series.find(({ index }) => index === plan.series)

  const options = useMemo(() => {
    const newest = Math.max(...directory.teams.map(({ lastDay }) => lastDay))
    return directory.teams
      .filter(({ lastDay, games, own }) => own || (newest - lastDay < ACTIVE_DAYS && games >= 5))
      .sort((a, b) => Number(b.own) - Number(a.own) || names.team(a.id).localeCompare(names.team(b.id)))
      .map(({ id, games, own }) => ({ id, name: names.team(id), note: own ? 'Your own' : `${games} games` }))
  }, [directory, names])

  const adding = (side: Side) => ({ label: 'Add your own team', onChoose: () => setEditing({ side }) })
  const editButton = (side: Side) =>
    teams.get(plan[side])?.own && (
      <Tooltip label={`Edit ${names.team(plan[side])}`}>
        <button className={styles.icon} aria-label={`Edit ${names.team(plan[side])}`} onClick={() => setEditing({ side, team: ownTeam(plan[side]) })}>
          <PencilSimpleIcon weight="bold" />
        </button>
      </Tooltip>
    )

  const change = (key: Side) => (id: number) => {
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
        <Picker value={plan.team} options={options} label="Your team" onPick={change('team')} display={names.team(plan.team)} footer={adding('team')} />
        {editButton('team')}
        <Tooltip label="Swap sides and see their problem">
          <button className={styles.icon} aria-label="Swap sides" onClick={() => update({ team: plan.against, against: plan.team, swaps: {}, games: flipSides(plan.games) })}>
            <SwapIcon weight="bold" />
          </button>
        </Tooltip>
        <Picker value={plan.against} options={options} label="Opponent" onPick={change('against')} display={names.team(plan.against)} footer={adding('against')} />
        {editButton('against')}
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
      {editing && (
        <TeamEditor
          team={editing.team}
          onClose={() => setEditing(undefined)}
          onSaved={(id) => {
            change(editing.side)(id)
            setEditing(undefined)
          }}
          onRemoved={() => {
            update({ [editing.side]: MISSING_TEAM, series: PLANNING_AHEAD, swaps: {} })
            setEditing(undefined)
          }}
        />
      )}
      <i className={`${styles.progress} ${busy ? styles.busy : ''}`} aria-hidden="true" />
    </header>
  )
}
