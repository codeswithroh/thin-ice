import type { BriefView } from '@engine'
import record from '@data/case.json'
import { isThin } from './game'

export const brief = record.brief as unknown as BriefView

const lookUp = (names: Record<string, string>) => (id: number) => names[id] ?? ''

export const championName = lookUp(record.champions)
export const playerName = lookUp(record.players)
export const teamName = lookUp(record.teams)

export const [ours, theirs] = brief.sides

const planned = new Map(brief.plan.map((step, index) => [`${step.player}-${step.champion}`, index]))

export const planRank = (player: number, champion: number) => planned.get(`${player}-${champion}`)

export const drafts = brief.played.map((game) => ({
  won: game.winner === ours.team,
  picks: game.picks.slice(0, 5),
  names: game.picks.map((pick) => championName(pick.champion)),
}))

export const plannedAndDrafted = drafts.flatMap(({ picks }) => picks).filter((pick) => planRank(pick.player, pick.champion) !== undefined).length

export const stairs = brief.plan.map((step) => ({
  key: `${step.player}-${step.champion}`,
  player: playerName(step.player),
  champion: championName(step.champion),
  experience: step.experience,
  saved: step.before - step.after,
}))

export const startingRisk = ours.seats.reduce((total, seat) => total + seat.lateThin, 0)

export const settledPools = ours.seats.map((seat) => ({
  player: seat.player,
  champions: seat.champions.filter(({ experience }) => !isThin(experience)).map(({ champion }) => champion),
}))

export const usedBefore = (game: number) => new Set(brief.played.slice(0, game).flatMap(({ picks }) => picks.map(({ champion }) => champion)))

const caseAt = (view: string) => `/plan?team=${ours.team}&against=${theirs.team}&series=${record.series}&view=${view}`

export const caseLink = caseAt('record')
export const liveLink = caseAt('live')
