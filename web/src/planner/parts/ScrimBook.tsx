import type { SeatView } from '@engine'
import { DownloadSimpleIcon, MinusIcon, PlusIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { plural } from '@/lib/format'
import { readScrimSheet, writeScrimSheet, type ScrimSheet } from '@/lib/scrimSheet'
import { Button } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import styles from './ScrimBook.module.css'

const SHOWN_PROBLEMS = 4
const MAX_BYTES = 2_000_000

const save = (name: string, text: string) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

export const ScrimBook = ({ seats }: { seats: SeatView[] }) => {
  const { directory, names, checkIns, addScrims, importScrims } = usePlanner()
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [sheet, setSheet] = useState<ScrimSheet>()
  const [trouble, setTrouble] = useState('')
  const scrims = checkIns.filter(({ games }) => games > 0)
  const rows = seats.map(({ player }) => ({ player, entries: scrims.filter((entry) => entry.player === player).sort((a, b) => b.games - a.games) }))
  const elsewhere = scrims.length - rows.reduce((total, { entries }) => total + entries.length, 0)

  const read = async (file?: File) => {
    if (!file) return
    setSheet(undefined)
    if (file.size > MAX_BYTES) return setTrouble('That file is too big to be a scrim sheet.')
    const found = readScrimSheet(await file.text(), directory, new Set(seats.map(({ player }) => player)))
    setTrouble(found.entries.length ? '' : 'Nothing in that file matched. It needs a player, a champion and a number of games on each line.')
    setSheet(found)
    if (found.entries.length) importScrims(found.entries)
  }

  return (
    <div
      className={`${styles.book} ${over ? styles.over : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        void read(event.dataTransfer.files[0])
      }}
    >
      <header>
        <div>
          <h2>Your scrims</h2>
          <p>Drop in a spreadsheet saved as CSV with player, champion and games. It stays in this browser and is never uploaded.</p>
        </div>
        <div className={styles.actions}>
          <input ref={input} type="file" accept=".csv,.tsv,.txt,text/csv" hidden onChange={(event) => void read(event.target.files?.[0]).finally(() => input.current && (input.current.value = ''))} />
          <Button look="light" onClick={() => input.current?.click()}>
            <UploadSimpleIcon weight="bold" /> Bring in a sheet
          </Button>
          <Tooltip label={scrims.length ? 'Save your scrims as a spreadsheet' : 'Save an empty sheet with your five players to fill in'}>
            <Button look="outline" onClick={() => save('thin-ice-scrims.csv', scrims.length ? writeScrimSheet(scrims, names) : `player,champion,games\n${seats.map(({ player }) => `${names.player(player)},,`).join('\n')}`)}>
              <DownloadSimpleIcon weight="bold" /> {scrims.length ? 'Save' : 'Blank sheet'}
            </Button>
          </Tooltip>
        </div>
      </header>
      <div role="status">
        {trouble && <p className={styles.trouble}>{trouble}</p>}
        {sheet && sheet.entries.length > 0 && <p className={styles.result}>Read {plural(sheet.entries.length, 'champion')}. Counts in the sheet replaced the ones here.</p>}
        {sheet && sheet.skipped.length > 0 && (
          <ul className={styles.skipped}>
            {sheet.skipped.slice(0, SHOWN_PROBLEMS).map(({ line, text, reason }) => (
              <li key={line}>
                Line {line}, “{text.slice(0, 40)}”: {reason}
              </li>
            ))}
            {sheet.skipped.length > SHOWN_PROBLEMS && <li>And {sheet.skipped.length - SHOWN_PROBLEMS} more</li>}
          </ul>
        )}
      </div>
      <div className={styles.rows}>
        {rows.map(({ player, entries }) => (
          <div key={player}>
            <b>{names.player(player)}</b>
            <ul>
              <AnimatePresence mode="popLayout" initial={false}>
                {entries.map(({ champion, games }) => (
                  <motion.li key={champion} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                    <Tooltip label={`${names.champion(champion)}, ${plural(games, 'scrim game')}`}>
                      <span tabIndex={0}>
                        <ChampionTile name={names.champion(champion)} size={40} />
                      </span>
                    </Tooltip>
                    <button aria-label={`One fewer on ${names.champion(champion)}`} onClick={() => addScrims(player, champion, -1)}>
                      <MinusIcon weight="bold" />
                    </button>
                    <output>{games}</output>
                    <button aria-label={`One more on ${names.champion(champion)}`} onClick={() => addScrims(player, champion, 1)}>
                      <PlusIcon weight="bold" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
              {!entries.length && <li className={styles.none}>No scrims yet</li>}
            </ul>
          </div>
        ))}
      </div>
      {elsewhere > 0 && <p className={styles.elsewhere}>{elsewhere} more for players outside this lineup.</p>}
    </div>
  )
}
