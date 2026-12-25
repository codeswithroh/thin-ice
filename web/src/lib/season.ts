import type { DirectoryView, FixtureView } from '@engine'
import { today } from './format'

const WEEK = 7

const SHORTEST = 3

const isPlannable = ({ day, bestOf }: FixtureView) => day > today() - 0.25 && bestOf >= SHORTEST

export const fixturesOf = ({ fixtures }: DirectoryView) => fixtures.filter(isPlannable)

export const nextFixture = (directory: DirectoryView, team: number, against?: number) =>
  fixturesOf(directory).find(({ teams }) => teams.includes(team) && (against === undefined || teams.includes(against)))

export const planningDay = (directory: DirectoryView, team: number, against: number) => nextFixture(directory, team, against)?.day ?? Math.floor(today()) + WEEK
