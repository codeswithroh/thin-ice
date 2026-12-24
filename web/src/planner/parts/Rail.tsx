import { ArchiveIcon, BroadcastIcon, CalendarDotsIcon, CrosshairIcon, ListChecksIcon, SnowflakeIcon, type Icon } from '@phosphor-icons/react'
import { Link } from 'wouter'
import { Mark } from '@/ui/Logo'
import { usePlanner } from '../state/PlannerContext'
import { VIEWS, type View } from '../state/usePlan'
import styles from './Rail.module.css'

const ITEMS: Record<View, { label: string; icon: Icon }> = {
  rink: { label: 'Ice', icon: SnowflakeIcon },
  practice: { label: 'Scrims', icon: ListChecksIcon },
  opponent: { label: 'Them', icon: CrosshairIcon },
  live: { label: 'Live', icon: BroadcastIcon },
  season: { label: 'Season', icon: CalendarDotsIcon },
  record: { label: 'Record', icon: ArchiveIcon },
}

export const Rail = () => {
  const { plan, goTo } = usePlanner()
  return (
    <nav className={styles.rail} aria-label="Planner views">
      <Link href="/" className={styles.home} aria-label="Thin Ice home">
        <Mark size={42} />
      </Link>
      <div className={styles.items}>
        <i className={styles.marker} style={{ '--at': VIEWS.indexOf(plan.view) } as React.CSSProperties} />
        {VIEWS.map((view) => {
          const { label, icon: ViewIcon } = ITEMS[view]
          const active = plan.view === view
          return (
            <button key={view} aria-current={active ? 'page' : undefined} onClick={() => goTo(view)}>
              <ViewIcon size={25} weight={active ? 'fill' : 'duotone'} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
