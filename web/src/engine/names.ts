import type { DirectoryView, PlayerView, TeamView } from '@engine'

export type Names = {
  champion: (id: number) => string
  player: (id: number) => string
  team: (id: number) => string
}

const byId = <Item extends { id: number }>(items: Item[]) => new Map(items.map((item) => [item.id, item]))

const shortTeam = (name: string) => name.replace(/ \(.*\)$/, '')

export const indexDirectory = (directory: DirectoryView) => {
  const players: Map<number, PlayerView> = byId(directory.players)
  const teams: Map<number, TeamView> = byId(directory.teams)
  const names: Names = {
    champion: (id) => directory.champions[id] ?? '',
    player: (id) => players.get(id)?.name ?? '',
    team: (id) => shortTeam(teams.get(id)?.name ?? ''),
  }
  return { directory, players, teams, names }
}

export type IndexedDirectory = ReturnType<typeof indexDirectory>
