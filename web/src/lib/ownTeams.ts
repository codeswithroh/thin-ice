import type { OwnTeam } from './teamCode'
import { readTeam, writeTeam } from './teamCode'

const STORAGE_KEY = 'thin-ice:teams'
const PARAMETER = 'own'

const readSaved = (): OwnTeam[] => {
  try {
    const codes: string[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return codes.map(readTeam).filter((team) => team !== undefined)
  } catch {
    return []
  }
}

const readLinked = (search: string) =>
  new URLSearchParams(search)
    .getAll(PARAMETER)
    .map(readTeam)
    .filter((team) => team !== undefined)

const inBrowser = typeof window !== 'undefined'
const saved = new Map(inBrowser ? readSaved().map((team) => [team.id, team]) : [])
const linked = new Map(inBrowser ? readLinked(window.location.search).map((team) => [team.id, team]) : [])

const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved.values()].map(writeTeam)))
  } catch {
    return
  }
}

export const ownTeams = () => [...new Map([...saved, ...linked]).values()]

export const ownTeam = (id: number) => linked.get(id) ?? saved.get(id)

export const keepTeam = (team: OwnTeam) => {
  linked.delete(team.id)
  saved.set(team.id, team)
  persist()
}

export const dropTeam = (id: number) => {
  linked.delete(id)
  saved.delete(id)
  persist()
}

export const describeTeams = (params: URLSearchParams, ids: number[]) =>
  ids.map(ownTeam).forEach((team) => team && params.append(PARAMETER, writeTeam(team)))
