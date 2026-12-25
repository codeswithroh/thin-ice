import type { DirectoryView } from '@engine'
import type { Names } from '@/engine/names'
import { ROLES } from './game'
import { cleanName } from './teamCode'

export type ScrimEntry = { player: number; champion: number; games: number }
export type SkippedLine = { line: number; text: string; reason: string }
export type ScrimSheet = { entries: ScrimEntry[]; skipped: SkippedLine[] }

type Roster = Pick<DirectoryView, 'players' | 'champions'>
type Columns = { player: number; champion: number; games: number }

const COLUMNS = ['player', 'champion', 'games'] as const
const MAX_GAMES = 500
const ALIASES: Record<string, string> = { wukong: 'monkeyking', monkeyking: 'wukong', nunu: 'nunuwillump', renata: 'renataglasc', jarvan: 'jarvaniv', j4: 'jarvaniv', tf: 'twistedfate', mf: 'missfortune' }

const plain = (text: string) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]/gu, '')

const separatorOf = (text: string) => ['\t', ';', ','].find((mark) => text.split('\n', 1)[0].includes(mark)) ?? ','

const splitLine = (line: string, separator: string) => {
  const cells = ['']
  let quoted = false
  for (const letter of line) {
    if (letter === '"') quoted = !quoted
    else if (letter === separator && !quoted) cells.push('')
    else cells[cells.length - 1] += letter
  }
  return cells.map((cell) => cell.trim())
}

const columnsFrom = (header: string[]): Columns | undefined => {
  const [player, champion, games] = COLUMNS.map((name) => header.findIndex((cell) => plain(cell) === name))
  return player >= 0 && champion >= 0 ? { player, champion, games } : undefined
}

const playerIndex = ({ players }: Roster, onIce: Set<number>) => {
  const rank = ({ id, lastDay }: Roster['players'][number]) => (onIce.has(id) ? Infinity : lastDay)
  return new Map([...players].sort((a, b) => rank(a) - rank(b)).map((entry) => [plain(entry.name.replace(/ \(.*\)$/, '')), entry.id]))
}

const championFinder = (champions: string[]) => {
  const byName = new Map(champions.map((name, id) => [plain(name), id]))
  return (text: string) => byName.get(plain(text)) ?? byName.get(ALIASES[plain(text)] ?? '')
}

const readLines = (text: string, champions: string[], playerOf: (name: string) => number | undefined, unknownPlayer: string): ScrimSheet => {
  const separator = separatorOf(text)
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const named = columnsFrom(splitLine(lines[0], separator))
  const columns = named ?? { player: 0, champion: 1, games: 2 }
  const championOf = championFinder(champions)
  const totals = new Map<string, ScrimEntry>()
  const skipped: SkippedLine[] = []

  lines.forEach((text, index) => {
    if (!text.trim() || (named && index === 0)) return
    const cells = splitLine(text, separator)
    if (!cells[columns.champion]) return
    const player = playerOf(cells[columns.player] ?? '')
    const champion = championOf(cells[columns.champion] ?? '')
    const count = cells[columns.games]
    const games = count ? Number(count) : 1
    const skip = (reason: string) => skipped.push({ line: index + 1, text, reason })
    if (player === undefined) return skip(unknownPlayer)
    if (champion === undefined) return skip('no champion by that name')
    if (!Number.isInteger(games) || games < 1 || games > MAX_GAMES) return skip('games should be a whole number')
    const key = `${player}-${champion}`
    totals.set(key, { player, champion, games: (totals.get(key)?.games ?? 0) + games })
  })
  return { entries: [...totals.values()], skipped }
}

export const readScrimSheet = (text: string, roster: Roster, onIce: Set<number>): ScrimSheet => {
  const players = playerIndex(roster, onIce)
  return readLines(text, roster.champions, (name) => players.get(plain(name)), 'no player by that name')
}

export const readTeamSheet = (text: string, champions: string[]) => {
  const found: string[] = []
  const seatOf = (name: string) => {
    const seat = found.findIndex((known) => plain(known) === plain(name))
    if (seat >= 0 || !plain(name)) return seat < 0 ? undefined : seat
    return found.length < ROLES.length ? found.push(name) - 1 : undefined
  }
  const { entries, skipped } = readLines(text, champions, seatOf, 'a team has five named players')
  const players = ROLES.map((_, seat) => ({
    name: cleanName(found[seat] ?? ''),
    champions: entries.filter(({ player }) => player === seat).map(({ champion, games }) => ({ champion, games })),
  }))
  return { players, skipped }
}

export const writeScrimSheet = (entries: ScrimEntry[], names: Names) =>
  [COLUMNS.join(','), ...entries.map(({ player, champion, games }) => [names.player(player), names.champion(champion), games].map((cell) => (/[",]/.test(String(cell)) ? `"${cell}"` : cell)).join(','))].join('\n')
