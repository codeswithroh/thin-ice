import type { BriefRequest, SeriesView } from '@engine'
import { useMemo, useState } from 'react'
import { totalOf } from '@/lib/forecasts'
import { localDate, percent, shortDate } from '@/lib/format'
import { ESTABLISHED, LATE_FROM } from '@/lib/game'
import { fixturesOf } from '@/lib/season'
import { Segmented } from '@/ui/Segmented'
import { FixtureCard } from '../parts/FixtureCard'
import { PlayedSeries } from '../parts/PlayedSeries'
import { usePlanner } from '../state/PlannerContext'
import { useForecasts } from '../state/useEngine'
import { PLANNING_AHEAD } from '../state/usePlan'
import styles from './SeasonView.module.css'

const SHOWN = 30
const EVERYONE = 'everyone'
const OWN = 'own'

type Tab = 'ahead' | 'played'

const requestFor = (teams: number[], players: number[][], bestOf: number, beforeSeries: number, day: number) =>
  ({ teams, players, bestOf, beforeSeries, day, blocks: 1, checkIns: [] }) as unknown as BriefRequest

const groupByDate = <Item extends { day: number }>(items: Item[]) => Object.entries(Object.groupBy(items, ({ day }) => localDate(day))) as [string, Item[]][]

export const SeasonView = () => {
  const { directory, names, teams, players: known, plan, update, checkedAt } = usePlanner()
  const [tab, setTab] = useState<Tab>('ahead')
  const [scope, setScope] = useState(EVERYONE)

  const { fixtures, played, requests } = useMemo(() => {
    const inScope = ({ teams: sides }: { teams: number[] }) => scope === EVERYONE || sides.includes(plan.team)
    const fixtures = fixturesOf(directory).filter(inScope).slice(0, SHOWN)
    const played = directory.series.filter((entry) => inScope(entry) && entry.wins[0] + entry.wins[1] > LATE_FROM && entry.players.flat().every((id) => (known.get(id)?.games ?? 0) >= ESTABLISHED)).slice(-SHOWN).reverse()
    const requests =
      tab === 'ahead'
        ? fixtures.map(({ teams: sides, bestOf, day }) => requestFor(sides, sides.map((id) => teams.get(id)?.players ?? []), bestOf, PLANNING_AHEAD, day))
        : played.map(({ teams: sides, players, bestOf, index, day }) => requestFor(sides, players, bestOf, index, day))
    return { fixtures, played, requests }
  }, [directory, teams, known, plan.team, scope, tab])

  const forecasts = useForecasts(requests)
  const ready = forecasts.filter((forecast) => forecast !== undefined)
  const newGames = directory.series.filter(({ day }) => day >= directory.seasonStart).length
  const openSeries = ({ index, teams: sides, bestOf }: SeriesView) => {
    const own = Math.max(0, sides.indexOf(plan.team))
    update({ view: 'record', series: index, team: sides[own], against: sides[1 - own], bestOf, swaps: {} })
  }
  const total = tab === 'played' && ready.length ? totalOf(ready) : undefined

  return (
    <section className={styles.view}>
      <header className={styles.head}>
        <h1>{tab === 'ahead' ? <>Who runs out first, <em>match by match</em></> : <>Forecast before, <em>counted after</em></>}</h1>
        <div className={styles.controls}>
          <Segmented value={tab} options={[{ value: 'ahead', label: 'Coming up' }, { value: 'played', label: 'Played' }]} label="Matches" onChange={(value) => setTab(value as Tab)} />
          <Segmented value={scope} options={[{ value: EVERYONE, label: 'Every team' }, { value: OWN, label: names.team(plan.team) }]} label="Teams" onChange={setScope} />
        </div>
      </header>

      {tab === 'ahead' ? (
        <>
          <p className={styles.key}>
            <i /> Thin picks expected in games 1, 2 and 3. The number is for the last game.
          </p>
          {fixtures.length ? (
            groupByDate(fixtures).map(([date, matches]) => (
              <div key={date} className={styles.day}>
                <h2>{date}</h2>
                <div className={styles.cards}>
                  {matches.map((fixture) => (
                    <FixtureCard
                      key={`${fixture.day}-${fixture.teams}`}
                      fixture={fixture}
                      forecast={forecasts[fixtures.indexOf(fixture)]}
                      onOpen={(team, against) => update({ view: 'rink', team, against, bestOf: fixture.bestOf, series: PLANNING_AHEAD, swaps: {} })}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className={styles.none}>
              <h2>No dates for {names.team(plan.team)} yet</h2>
              <p>They show up here as soon as the league schedule is on Leaguepedia. You can still plan any matchup from the bar above.</p>
            </div>
          )}
        </>
      ) : (
        <>
          <div className={styles.total}>
            <div>
              <strong className={styles.forecast}>{total ? Math.round(total.forecast) : '–'}</strong>
              <span>thin picks forecast</span>
            </div>
            <div>
              <strong className={styles.drafted}>{total ? total.drafted : '–'}</strong>
              <span>thin picks drafted</span>
            </div>
            <p>
              {total
                ? `${ready.length} series, ${total.picks} late picks by players with at least ${ESTABLISHED} pro games. The forecast's error is ${percent(Math.abs(total.better))} ${total.better >= 0 ? 'lower' : 'higher'} than guessing the average.`
                : 'Replaying each series using only the games before it.'}
            </p>
          </div>
          <PlayedSeries series={played} forecasts={forecasts} onOpen={openSeries} />
        </>
      )}

      <p className={styles.source}>
        {checkedAt ? `Leaguepedia checked at ${new Date(checkedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.` : `Showing the saved calendar from ${shortDate(directory.seasonStart)}.`}{' '}
        {newGames ? `${newGames} series added since ${shortDate(directory.seasonStart)}.` : 'New results join the forecast by themselves once the season starts.'}
      </p>
    </section>
  )
}
