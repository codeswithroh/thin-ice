import type { CheckIn } from '@engine'
import { useCallback, useState } from 'react'
import type { ScrimEntry } from '@/lib/scrimSheet'
import { BLOCK_GAMES } from '@/lib/game'

export type CheckInRecord = Pick<CheckIn, 'player' | 'champion' | 'games' | 'avoid'>

const STORAGE_KEY = 'thin-ice:check-ins'

const readStored = (): CheckInRecord[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
}

const store = (entries: CheckInRecord[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  return entries
}

const matches = (player: number, champion: number) => (entry: CheckInRecord) => entry.player === player && entry.champion === champion

export const useCheckIns = () => {
  const [checkIns, setCheckIns] = useState(readStored)

  const change = useCallback((player: number, champion: number, next: (entry: CheckInRecord) => CheckInRecord) => {
    setCheckIns((entries) => {
      const isSame = matches(player, champion)
      const current = entries.find(isSame) ?? { player, champion, games: 0, avoid: false }
      const updated = next(current)
      const kept = entries.filter((entry) => !isSame(entry))
      return store(updated.games || updated.avoid ? [...kept, updated] : kept)
    })
  }, [])

  const addScrims = useCallback((player: number, champion: number, games = BLOCK_GAMES) => change(player, champion, (entry) => ({ ...entry, games: Math.max(0, entry.games + games), avoid: false })), [change])
  const toggleAvoid = useCallback((player: number, champion: number) => change(player, champion, (entry) => ({ ...entry, games: 0, avoid: !entry.avoid })), [change])
  const importScrims = useCallback((sheet: ScrimEntry[]) => {
    setCheckIns((entries) => {
      const kept = entries.filter((entry) => !sheet.some(({ player, champion }) => matches(player, champion)(entry)))
      return store([...kept, ...sheet.map((entry) => ({ ...entry, avoid: false }))])
    })
  }, [])
  const clear = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setCheckIns([])
  }, [])

  return { checkIns, addScrims, toggleAvoid, importScrims, clear }
}

export type CheckInActions = ReturnType<typeof useCheckIns>
