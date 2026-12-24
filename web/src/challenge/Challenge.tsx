import type { RoundView } from '@engine'
import { ProhibitIcon } from '@phosphor-icons/react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'wouter'
import type { IndexedDirectory } from '@/engine/names'
import { percent, plural } from '@/lib/format'
import { writePlan, readPlan } from '@/planner/state/usePlan'
import { useDirectory } from '@/planner/state/useEngine'
import { Button } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Logo } from '@/ui/Logo'
import { Segmented } from '@/ui/Segmented'
import { Tooltip } from '@/ui/Tooltip'
import { BreakScene } from './BreakScene'
import styles from './Challenge.module.css'
import { ChallengeSkeleton } from './ChallengeSkeleton'
import { RoundTrack } from './RoundTrack'
import { BANS, useChallenge } from './useChallenge'
import { VerdictPanel } from './VerdictPanel'

const FIRST_SEAT = 1
const LISTED = 12
const HEALED = 0.1
const HOLD_MS = 1700

const useReveal = (rounds: RoundView[]) => {
  const [seen, setSeen] = useState(0)
  useEffect(() => {
    if (rounds.length <= seen) {
      setSeen(rounds.length)
      return
    }
    const timer = setTimeout(() => setSeen(rounds.length), HOLD_MS)
    return () => clearTimeout(timer)
  }, [rounds.length, seen])
  return rounds.length > seen ? rounds.at(-1) : undefined
}

const headline = (player: string, rounds: RoundView[], over: boolean, scrimmed: boolean, revealed?: RoundView): ReactNode => {
  const last = rounds.at(-1)
  if (scrimmed) return <>Ten scrims, <em>thicker ice</em></>
  if (last?.fell) return <>{player} went through <em>in game {rounds.length}</em></>
  if (revealed) return <>The ice <em>holds</em></>
  if (over) return <>{player} made it <em>to the end</em></>
  if (!rounds.length) return <>Put {player} <em>through the ice</em></>
  return <>Game {rounds.length + 1}. <em>Two more bans</em></>
}

const actionLabel = (held: number, open: number, game: number, over: boolean) => {
  if (over) return 'Replaying…'
  return held < BANS && open >= BANS ? `Pick ${BANS - held} to ban` : `Draft game ${game}`
}

const Board = ({ indexed }: { indexed: IndexedDirectory }) => {
  const { seat, seed, held, match, view, verdict, over, toggleBan, draft, restart } = useChallenge(indexed, FIRST_SEAT)
  const [scrimmed, setScrimmed] = useState(false)
  const { names } = indexed
  const [team, against] = match.teams.map(names.team)
  const players = match.players[0].map(names.player)
  const player = players[seat]
  const rounds = view?.rounds ?? []
  const revealed = useReveal(rounds)
  const last = rounds.at(-1)
  const fell = Boolean(last?.fell)
  const risk = revealed ? revealed.risk : (view?.risk ?? 0)
  const planLink = `/plan?${writePlan({ ...readPlan('', indexed), bestOf: match.bestOf, view: 'practice' })}`
  const again = (next = seat) => {
    setScrimmed(false)
    restart(next)
  }

  return (
    <main className={styles.page}>
      <BreakScene thin={scrimmed ? HEALED : risk} broken={fell && !scrimmed} variant={seat % 3}>
        <div className={styles.risk} hidden={scrimmed} aria-live="polite">
          {revealed || over ? (
            last && (
              <>
                <ChampionTile name={names.champion(last.champion)} size={52} tone={fell ? 'thin' : 'plain'} />
                <span>
                  <b>{names.champion(last.champion)}</b>
                  {last.experience ? plural(last.experience, 'pro game') : 'No pro games'}
                </span>
              </>
            )
          ) : (
            <span>
              <strong className={risk >= 0.5 ? styles.hot : ''}>{view ? percent(risk) : '…'}</strong>
              chance the ice breaks
            </span>
          )}
        </div>
      </BreakScene>

      <header className={styles.top}>
        <Link href="/" aria-label="Thin Ice home">
          <Logo />
        </Link>
        <Segmented value={seat} options={players.map((label, value) => ({ value, label }))} label="Player to break" onChange={(value) => again(value)} />
      </header>

      <div className={styles.title}>
        <h1 key={`${seed}-${rounds.length}-${revealed ? 'reveal' : 'choose'}-${scrimmed}`}>{headline(player, rounds, over, scrimmed, revealed)}</h1>
        {!rounds.length && <p>You draft for {against} against {team}. Ban two champions a game. If {player} ends up on one with fewer than five pro games, the ice breaks.</p>}
        <RoundTrack rounds={rounds} names={names} over={over} />
      </div>

      <div className={styles.tray}>
        {over && view && !revealed ? (
          <VerdictPanel player={player} verdict={verdict} names={names} planLink={planLink} onScrim={setScrimmed} onRetry={() => again()} />
        ) : (
          <div className={styles.choose} data-waiting={revealed ? '' : undefined}>
            <div className={styles.pool}>
              <h2>{player}’s champions, with pro games on each</h2>
              <div className={styles.tiles} role="group" aria-label={`Champions ${player} knows`}>
                {(view?.targets ?? []).slice(0, LISTED).map(({ champion, experience, riskIfBanned }) => {
                  const banned = held.includes(champion)
                  const name = names.champion(champion)
                  return (
                    <Tooltip key={champion} label={banned ? `Take back the ${name} ban` : `Ban ${name}: the risk goes to ${percent(riskIfBanned)}`}>
                      <button aria-pressed={banned} aria-label={`Ban ${name}`} disabled={Boolean(revealed)} onClick={() => toggleBan(champion)}>
                        <ChampionTile name={name} size={60} tone={banned ? 'gone' : 'plain'} />
                        {banned && <ProhibitIcon weight="bold" />}
                        <small>{experience}</small>
                      </button>
                    </Tooltip>
                  )
                })}
              </div>
            </div>
            <Button onClick={draft} disabled={held.length < Math.min(BANS, view?.targets.length ?? BANS) || Boolean(revealed)}>
              {actionLabel(held.length, view?.targets.length ?? BANS, rounds.length + 1, over)}
            </Button>
          </div>
        )}
      </div>
    </main>
  )
}

export const Challenge = () => {
  const { value, error } = useDirectory()
  if (error) return <p role="alert">{error}</p>
  return value ? <Board indexed={value} /> : <ChallengeSkeleton />
}
