import type { ForecastView } from '@engine'
import { sum } from './format'
import { LATE_FROM, ROLES } from './game'
import { study } from './study'

const usualRate = (game: number) => study.thinByGame[game].average / ROLES.length

export const tallyOf = ({ checked }: ForecastView) => ({
  forecast: sum(checked.map(({ forecast }) => forecast)),
  drafted: sum(checked.map(({ thin }) => thin)),
  picks: sum(checked.map(({ picks }) => picks)),
})

const usualError = ({ checked }: ForecastView) =>
  sum(checked.map(({ game, picks, thin }) => picks * usualRate(game) ** 2 + thin * (1 - 2 * usualRate(game))))

export const totalOf = (forecasts: ForecastView[]) => {
  const tallies = forecasts.map(tallyOf)
  const picks = sum(tallies.map((tally) => tally.picks))
  return {
    forecast: sum(tallies.map((tally) => tally.forecast)),
    drafted: sum(tallies.map((tally) => tally.drafted)),
    picks,
    better: 1 - sum(forecasts.map(({ error }) => error)) / sum(forecasts.map(usualError)),
  }
}

export const lateRisk = (expected: number[]) => expected.slice(LATE_FROM).at(-1) ?? 0
