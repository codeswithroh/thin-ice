import { ROLES } from '@/lib/game'

export type GameEntry = { won: boolean; picks: number[] }

export const NO_PICK = -1
export const PICKS = ROLES.length * 2
const UNKNOWN = '_'

export const emptyDraft = () => Array<number>(PICKS).fill(NO_PICK)

export const scoreOf = (games: GameEntry[]) => {
  const wins = games.filter(({ won }) => won).length
  return { wins, losses: games.length - wins }
}

export const isDecided = (games: GameEntry[], bestOf: number) => {
  const { wins, losses } = scoreOf(games)
  return Math.max(wins, losses) > bestOf / 2
}

export const spentIn = (games: GameEntry[]) => new Set(games.flatMap(({ picks }) => picks).filter((champion) => champion !== NO_PICK))

export const writeGames = (games: GameEntry[]) =>
  games.map(({ won, picks }) => `${won ? 'w' : 'l'}${picks.map((champion) => (champion === NO_PICK ? UNKNOWN : champion)).join('.')}`).join('-')

const readGame = (text: string, champions: number): GameEntry | undefined => {
  const picks = text.slice(1).split('.').map((entry) => (entry === UNKNOWN ? NO_PICK : Number(entry)))
  const valid = picks.length === PICKS && picks.every((champion) => Number.isInteger(champion) && champion >= NO_PICK && champion < champions)
  return valid ? { won: text.startsWith('w'), picks } : undefined
}

export const readGames = (text: string | null, champions: number) =>
  (text ?? '').split('-').map((entry) => readGame(entry, champions)).filter((entry) => entry !== undefined)

export const flipSides = (games: GameEntry[]): GameEntry[] =>
  games.map(({ won, picks }) => ({ won: !won, picks: [...picks.slice(ROLES.length), ...picks.slice(0, ROLES.length)] }))
