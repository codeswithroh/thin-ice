import { ROLES } from './game'

export type OwnChampion = { champion: number; games: number }
export type OwnPlayer = { name: string; champions: OwnChampion[] }
export type OwnTeam = { id: number; name: string; players: OwnPlayer[] }

export const MAX_NAME = 24
export const MAX_GAMES = 500
const FIRST_ID = 1_000_000
const LAST_ID = 2 ** 28
const BETWEEN_PLAYERS = '*'
const BEFORE_NAME = '_'

export const newTeamId = () => FIRST_ID + Math.floor(Math.random() * (LAST_ID - FIRST_ID))

export const cleanName = (text: string) => text.replaceAll(BETWEEN_PLAYERS, '').slice(0, MAX_NAME)

export const cleanGames = (games: number) => Math.min(MAX_GAMES, Math.max(0, Math.round(games) || 0))

export const emptyTeam = (): OwnTeam => ({ id: newTeamId(), name: '', players: ROLES.map(() => ({ name: '', champions: [] })) })

const writePlayer = ({ name, champions }: OwnPlayer) => `${champions.map(({ champion, games }) => `${champion}.${games}`).join('-')}${BEFORE_NAME}${cleanName(name)}`

const readPlayer = (text: string): OwnPlayer => {
  const [counts, ...name] = text.split(BEFORE_NAME)
  const champions = counts
    .split('-')
    .filter(Boolean)
    .map((entry) => entry.split('.').map(Number))
    .filter(([champion]) => Number.isInteger(champion))
    .map(([champion, games]) => ({ champion, games: cleanGames(games) }))
  return { name: cleanName(name.join(BEFORE_NAME)), champions }
}

export const writeTeam = ({ id, name, players }: OwnTeam) => [id, cleanName(name), ...players.map(writePlayer)].join(BETWEEN_PLAYERS)

export const readTeam = (code: string): OwnTeam | undefined => {
  const [id, name, ...players] = code.split(BETWEEN_PLAYERS)
  const known = Number(id)
  const isValid = Number.isInteger(known) && known >= FIRST_ID && known < LAST_ID && players.length === ROLES.length
  return isValid ? { id: known, name: cleanName(name), players: players.map(readPlayer) } : undefined
}
