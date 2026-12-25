import { PlusIcon, TrashIcon, UploadSimpleIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { removeTeam, saveTeam } from '@/engine/client'
import { plural } from '@/lib/format'
import { isThin, ROLES } from '@/lib/game'
import { readTeamSheet } from '@/lib/scrimSheet'
import { cleanGames, cleanName, emptyTeam, MAX_NAME, type OwnPlayer, type OwnTeam } from '@/lib/teamCode'
import { Button } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Picker } from '@/ui/Picker'
import { Tooltip } from '@/ui/Tooltip'
import { usePlanner } from '../state/PlannerContext'
import styles from './TeamEditor.module.css'

type TeamEditorProps = { team?: OwnTeam; onClose: () => void; onSaved: (id: number) => void; onRemoved: () => void }

const NEW_COUNT = 10
const UNNAMED_TEAM = 'Our team'
const EXAMPLE = [
  ["K'Sante 31", 'Gnar 18', 'Renekton 12', 'Ornn 7', 'Aatrox 3'],
  ['Vi 26', 'Wukong 22', 'Jarvan IV 9', 'Lee Sin 4'],
  ['Orianna 35', 'Ahri 14', 'Azir 6'],
  ["Kai'Sa 40", 'Jinx 21', 'Ezreal 16', 'Ashe 8', 'Corki 2'],
  ['Nautilus 28', 'Rakan 19', 'Leona 11', 'Alistar 7', 'Braum 6', 'Lulu 3'],
]

const EXAMPLE_NAMES = ['Kettle', 'Moss', 'Dune', 'Pixel', 'Harbor']

const exampleFrom = (champions: string[]): OwnPlayer[] =>
  EXAMPLE.map((pool, role) => ({
    name: EXAMPLE_NAMES[role],
    champions: pool.map((entry) => {
      const at = entry.lastIndexOf(' ')
      return { champion: champions.indexOf(entry.slice(0, at)), games: Number(entry.slice(at)) }
    }),
  }))

const ready = ({ id, name, players }: OwnTeam): OwnTeam => ({
  id,
  name: cleanName(name).trim() || UNNAMED_TEAM,
  players: players.map(({ name, champions }, role) => ({ name: cleanName(name).trim() || ROLES[role], champions: champions.filter(({ games }) => games > 0) })),
})

export const TeamEditor = ({ team, onClose, onSaved, onRemoved }: TeamEditorProps) => {
  const { directory, names } = usePlanner()
  const dialog = useRef<HTMLDialogElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [draft, setDraft] = useState(() => team ?? emptyTeam())
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [sure, setSure] = useState(false)
  const champions = useMemo(() => directory.champions.map((name, id) => ({ id, name, note: '' })).sort((a, b) => a.name.localeCompare(b.name)), [directory])
  const isEmpty = draft.players.every(({ champions }) => !champions.length)

  useEffect(() => {
    dialog.current?.showModal()
    heading.current?.focus()
  }, [])

  const setPlayer = (seat: number, change: (player: OwnPlayer) => OwnPlayer) => setDraft((current) => ({ ...current, players: current.players.map((player, index) => (index === seat ? change(player) : player)) }))
  const setGames = (seat: number, champion: number, games: number) =>
    setPlayer(seat, (player) => ({ ...player, champions: player.champions.map((entry) => (entry.champion === champion ? { champion, games: cleanGames(games) } : entry)) }))
  const drop = (seat: number, champion: number) => setPlayer(seat, (player) => ({ ...player, champions: player.champions.filter((entry) => entry.champion !== champion) }))
  const add = (seat: number, champion: number) => setPlayer(seat, (player) => ({ ...player, champions: [...player.champions, { champion, games: NEW_COUNT }] }))

  const readFile = async (chosen?: File) => {
    if (!chosen) return
    const { players, skipped } = readTeamSheet(await chosen.text(), directory.champions)
    const found = players.reduce((total, { champions }) => total + champions.length, 0)
    if (!found) return setNote('Nothing in that file matched. It needs a player, a champion and a number of games on each line.')
    setDraft((current) => ({ ...current, players }))
    setNote(`Read ${plural(found, 'champion')}. Players are seated in the order they appear, top to support.${skipped.length ? ` Skipped ${plural(skipped.length, 'line')}, first line ${skipped[0].line}: ${skipped[0].reason}.` : ''}`)
  }

  const finish = async (work: Promise<void>, after: () => void) => {
    setBusy(true)
    await work.then(after, () => setNote('That didn’t save. Try again.'))
    setBusy(false)
  }
  const save = () => {
    const saved = ready(draft)
    return finish(saveTeam(saved), () => onSaved(saved.id))
  }

  return (
    <dialog ref={dialog} className={styles.editor} aria-labelledby="team-title" onClose={onClose} onPointerDown={(event) => event.target === dialog.current && onClose()}>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
        <header>
          <div>
            <h2 ref={heading} id="team-title" tabIndex={-1}>{team ? 'Edit your team' : 'Add your own team'}</h2>
            <p>List what each player knows and how many games they have on it. Count whatever you trust: scrims, matches or ranked. It stays in this browser unless you share the link.</p>
          </div>
          <Tooltip label="Close">
            <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
              <XIcon weight="bold" />
            </button>
          </Tooltip>
        </header>
        <div className={styles.start}>
          <label className={styles.field}>
            <span>Team name</span>
            <input value={draft.name} maxLength={MAX_NAME} placeholder={UNNAMED_TEAM} onChange={({ target }) => setDraft((current) => ({ ...current, name: target.value }))} />
          </label>
          <input ref={file} type="file" accept=".csv,.tsv,.txt,text/csv" hidden onChange={({ target }) => void readFile(target.files?.[0]).finally(() => (target.value = ''))} />
          <Tooltip label="A CSV with player, champion and games on each line">
            <Button look="outline" onClick={() => file.current?.click()}>
              <UploadSimpleIcon weight="bold" /> Bring in a sheet
            </Button>
          </Tooltip>
          {isEmpty && (
            <Button look="outline" onClick={() => setDraft((current) => ({ ...current, name: current.name || 'Example five', players: exampleFrom(directory.champions) }))}>
              Fill in an example
            </Button>
          )}
        </div>
        <p role="status" className={styles.note}>
          {note}
        </p>
        <ol className={styles.seats}>
          {draft.players.map(({ name, champions: pool }, seat) => (
            <li key={ROLES[seat]}>
              <label className={styles.field}>
                <span>{ROLES[seat]}</span>
                <input value={name} maxLength={MAX_NAME} placeholder="Player" onChange={({ target }) => setPlayer(seat, (player) => ({ ...player, name: target.value }))} />
              </label>
              <ul className={styles.pool}>
                {pool.map(({ champion, games }) => (
                  <li key={champion} className={`${styles.chip} ${isThin(games) ? styles.thin : ''}`}>
                    <ChampionTile name={names.champion(champion)} size={44} tone={isThin(games) ? 'thin' : 'plain'} />
                    <input type="number" min={0} inputMode="numeric" value={games || ''} aria-label={`Games on ${names.champion(champion)}`} onChange={({ target }) => setGames(seat, champion, target.valueAsNumber)} />
                    <button type="button" aria-label={`Take ${names.champion(champion)} off`} onClick={() => drop(seat, champion)}>
                      <XIcon weight="bold" />
                    </button>
                  </li>
                ))}
                <li className={styles.add}>
                  <Picker
                    value={-1}
                    look="bare"
                    label={`Add a champion for ${name || ROLES[seat].toLowerCase()}`}
                    options={champions.filter(({ id }) => !pool.some(({ champion }) => champion === id))}
                    onPick={(champion) => add(seat, champion)}
                    trigger={
                      <span className={styles.plus}>
                        <PlusIcon weight="bold" />
                      </span>
                    }
                  />
                </li>
              </ul>
            </li>
          ))}
        </ol>
        <footer>
          <Button type="submit" disabled={busy || isEmpty}>
            {busy ? 'Saving…' : 'Save and plan'}
          </Button>
          {team && (
            <Button look="outline" disabled={busy} onClick={() => (sure ? void finish(removeTeam(team.id), onRemoved) : setSure(true))} onBlur={() => setSure(false)}>
              <TrashIcon weight="bold" /> {sure ? 'Click again to delete' : 'Delete team'}
            </Button>
          )}
        </footer>
      </form>
    </dialog>
  )
}
