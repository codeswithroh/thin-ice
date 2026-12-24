import type { ComponentType } from 'react'
import { useEffect } from 'react'
import { Button } from '@/ui/Button'
import { MatchBar } from './parts/MatchBar'
import { Rail } from './parts/Rail'
import styles from './Planner.module.css'
import { PlannerSkeleton, ViewSkeleton } from './PlannerSkeleton'
import { PlannerProvider, usePlanner } from './state/PlannerContext'
import { useDirectory } from './state/useEngine'
import type { View } from './state/usePlan'
import { LiveView } from './views/LiveView'
import { OpponentView } from './views/OpponentView'
import { PracticeView } from './views/PracticeView'
import { RecordView } from './views/RecordView'
import { RinkView } from './views/RinkView'
import { SeasonView } from './views/SeasonView'
import type { ReadyViewProps } from './views/types'

const SCREENS: Record<View, ComponentType<ReadyViewProps>> = {
  rink: RinkView,
  practice: PracticeView,
  opponent: OpponentView,
  live: LiveView,
  season: SeasonView,
  record: RecordView,
}

const Trouble = ({ message }: { message: string }) => (
  <div className={styles.trouble} role="alert">
    <h1>The match data didn’t load</h1>
    <p>{message}. Check your connection and try again.</p>
    <Button onClick={() => window.location.reload()}>Try again</Button>
  </div>
)

const Workspace = () => {
  const { plan, brief, busy, error } = usePlanner()
  const Screen = SCREENS[plan.view]
  return (
    <div className={styles.planner}>
      <Rail />
      <div className={styles.column}>
        <MatchBar />
        <main key={plan.view} className={styles.main} aria-busy={busy}>
          {error ? <Trouble message={error} /> : brief ? <Screen key={`${plan.team}-${plan.against}`} brief={brief} /> : <ViewSkeleton />}
        </main>
      </div>
    </div>
  )
}

export const Planner = () => {
  const { value, error, checkedAt } = useDirectory()
  useEffect(() => void window.scrollTo(0, 0), [])
  if (error) return <Trouble message={error} />
  if (!value) return <PlannerSkeleton />
  return (
    <PlannerProvider key={value.directory.games} indexed={value} checkedAt={checkedAt}>
      <Workspace />
    </PlannerProvider>
  )
}
