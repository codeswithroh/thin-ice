import { describe, expect, it } from 'vitest'
import { emptyTeam, readTeam, writeTeam } from './teamCode'

const team = {
  id: 1_234_567,
  name: 'Night School & Co',
  players: ['Ana', '3.4_ever', 'Zoë', '', 'Bo-Lin'].map((name, role) => ({ name, champions: role === 1 ? [] : [{ champion: role, games: 12 }, { champion: 40 + role, games: 2 }] })),
}

describe('team codes', () => {
  it('survive a trip through a link', () => {
    const params = new URLSearchParams({ own: writeTeam(team) })
    expect(readTeam(new URLSearchParams(params.toString()).get('own')!)).toEqual(team)
  })

  it('reject anything that is not five players with a team id', () => {
    expect(['', '5*Short*a*b*c*d*e', '1234567*Four*a*b*c*d', 'x*y*a*b*c*d*e'].map(readTeam)).toEqual([undefined, undefined, undefined, undefined])
  })

  it('keep extreme counts within limits', () => {
    expect(readTeam('1234567*Big*7.99999_a*b*c*d*e')!.players[0].champions).toEqual([{ champion: 7, games: 500 }])
  })

  it('start empty with five seats', () => {
    expect(readTeam(writeTeam(emptyTeam()))!.players).toHaveLength(5)
  })
})
