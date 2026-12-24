import type { DirectoryView } from '@engine'
import type { Names } from '@/engine/names'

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

const championFinder = ({ champions }: Roster) => {
  const byName = new Map(champions.map((name, id) => [plain(name), id]))
  return (text: string) => byName.get(plain(text)) ?? byName.get(ALIASES[plain(text)] ?? '')
}

export const readScrimSheet = (text: string, roster: Roster, onIce: Set<number>): ScrimSheet => {
  const separator = separatorOf(text)
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const named = columnsFrom(splitLine(lines[0], separator))
  const columns = named ?? { player: 0, champion: 1, games: 2 }
  const players = playerIndex(roster, onIce)
  const championOf = championFinder(roster)
  const totals = new Map<string, ScrimEntry>()
  const skipped: SkippedLine[] = []

  lines.forEach((text, index) => {
    if (!text.trim() || (named && index === 0)) return
    const cells = splitLine(text, separator)
    if (!cells[columns.champion]) return
    const player = players.get(plain(cells[columns.player] ?? ''))
    const champion = championOf(cells[columns.champion] ?? '')
    const count = cells[columns.games]
    const games = count ? Number(count) : 1
    const skip = (reason: string) => skipped.push({ line: index + 1, text, reason })
    if (player === undefined) return skip('no pro player by that name')
    if (champion === undefined) return skip('no champion by that name')
    if (!Number.isInteger(games) || games < 1 || games > MAX_GAMES) return skip('games should be a whole number')
    const key = `${player}-${champion}`
    totals.set(key, { player, champion, games: (totals.get(key)?.games ?? 0) + games })
  })
  return { entries: [...totals.values()], skipped }
}

export const writeScrimSheet = (entries: ScrimEntry[], names: Names) =>
  [COLUMNS.join(','), ...entries.map(({ player, champion, games }) => [names.player(player), names.champion(champion), games].map((cell) => (/[",]/.test(String(cell)) ? `"${cell}"` : cell)).join(','))].join('\n')
