import { describe, expect, it } from 'vitest'
import { readScrimSheet, readTeamSheet, writeScrimSheet } from './scrimSheet'

const player = (id: number, name: string, lastDay: number) => ({ id, name, lastDay, role: 0, team: 0, games: 50 })
const roster = {
  players: [player(1, 'Loki (Lee Sang-min)', 10), player(2, 'Loki (Other)', 90), player(3, 'Blaber', 90)],
  champions: ['Wukong', "K'Sante", 'Jarvan IV'],
} as unknown as Parameters<typeof readScrimSheet>[1]
const read = (text: string, onIce: number[] = []) => readScrimSheet(text, roster, new Set(onIce))

describe('scrim sheets', () => {
  it('reads columns by name, in any order', () => {
    expect(read('date,Champion,Player,Games\n1 May,ksante,blaber,4').entries).toEqual([{ player: 3, champion: 1, games: 4 }])
  })

  it('counts one game per line when there is no games column', () => {
    expect(read('player;champion\nBlaber;J4\nBlaber;Jarvan IV').entries).toEqual([{ player: 3, champion: 2, games: 2 }])
  })

  it('prefers the player in the lineup when two share a name', () => {
    expect(read('Loki,Wukong,3', [1]).entries[0].player).toBe(1)
    expect(read('Loki,Wukong,3').entries[0].player).toBe(2)
  })

  it('says which lines it could not use', () => {
    const { entries, skipped } = read('player,champion,games\nNobody,Wukong,1\nBlaber,Teemoo,1\nBlaber,Wukong,-2\n\nBlaber,Wukong,5\nBlaber,,')
    expect(entries).toHaveLength(1)
    expect(skipped.map(({ line }) => line)).toEqual([2, 3, 4])
  })

  it('reads back what it writes', () => {
    const entries = [{ player: 3, champion: 1, games: 6 }]
    const names = { player: () => 'Blaber', champion: () => "K'Sante", team: () => '' }
    expect(read(writeScrimSheet(entries, names)).entries).toEqual(entries)
  })

  it('builds a team from its first five names', () => {
    const { players, skipped } = readTeamSheet('player,champion,games\nAna,Wukong,9\nBo,ksante,3\nANA,J4,2\nCy,Wukong,1\nDee,Wukong,1\nEli,Wukong,1\nFay,Wukong,1', roster.champions)
    expect(players.map(({ name }) => name)).toEqual(['Ana', 'Bo', 'Cy', 'Dee', 'Eli'])
    expect(players[0].champions).toEqual([{ champion: 0, games: 9 }, { champion: 2, games: 2 }])
    expect(skipped).toHaveLength(1)
  })
})
