import { lazy, Suspense } from 'react'
import { Route, Switch } from 'wouter'
import { ChallengeSkeleton } from '@/challenge/ChallengeSkeleton'
import { Landing } from '@/landing/Landing'
import { PlannerSkeleton } from '@/planner/PlannerSkeleton'

const Challenge = lazy(() => import('@/challenge/Challenge').then((module) => ({ default: module.Challenge })))
const Planner = lazy(() => import('@/planner/Planner').then((module) => ({ default: module.Planner })))

export const App = () => (
  <Switch>
    <Route path="/plan">
      <Suspense fallback={<PlannerSkeleton />}>
        <Planner />
      </Suspense>
    </Route>
    <Route path="/break">
      <Suspense fallback={<ChallengeSkeleton />}>
        <Challenge />
      </Suspense>
    </Route>
    <Route>
      <Landing />
    </Route>
  </Switch>
)
