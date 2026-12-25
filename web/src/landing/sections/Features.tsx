import { ArrowRightIcon, ProhibitIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Calibration } from '@/charts/Calibration'
import { RiskStairs } from '@/charts/RiskStairs'
import { ThinLines } from '@/charts/ThinLines'
import { brief, championName, liveLink, ours, playerName, settledPools, stairs, startingRisk, teamName, theirs, usedBefore } from '@/lib/caseStudy'
import { percent } from '@/lib/format'
import { ROLES } from '@/lib/game'
import { study } from '@/lib/study'
import { RisingText } from '@/motion/RisingText'
import { LinkButton } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import { Segmented } from '@/ui/Segmented'
import { Stepper } from '@/ui/Stepper'
import styles from './Features.module.css'

const LINES = ours.seats.map((seat) => ({ key: String(seat.player), name: playerName(seat.player), thin: seat.thin }))
const [SQUEEZE] = brief.squeezes
const WORST = String([...ours.seats].sort((a, b) => b.lateThin - a.lateThin)[0].player)

const PlanCard = () => {
  const [blocks, setBlocks] = useState(5)
  const chosen = stairs.slice(0, blocks)
  return (
    <article className={`${styles.card} ${styles.plan}`}>
      <header>
        <h3>Tell it how much you can practise</h3>
        <Stepper value={blocks} min={1} max={stairs.length} unit="champion" onChange={setBlocks} />
      </header>
      <div className={styles.stairs}>
        <RiskStairs start={startingRisk} stairs={chosen} />
      </div>
      <p>Each step is one champion for one player, five games each. The order is whatever cuts the most risk next.</p>
    </article>
  )
}

const SqueezeCard = () => {
  const [banned, setBanned] = useState(1)
  const risk = SQUEEZE.ladder[banned]
  return (
    <article className={`${styles.card} ${styles.squeeze}`}>
      <h3>
        Find where {teamName(theirs.team)} runs out
      </h3>
      <div className={styles.target}>
        {SQUEEZE.champions.map((champion, index) => {
          const removed = index < banned
          return (
            <button key={champion} aria-pressed={removed} onClick={() => setBanned(removed ? index : index + 1)} aria-label={`Take away ${championName(champion)}`}>
              <ChampionTile name={championName(champion)} size={76} tone={removed ? 'gone' : 'plain'} />
              {removed && <ProhibitIcon weight="bold" />}
              <span>{championName(champion)}</span>
            </button>
          )
        })}
      </div>
      <div className={styles.pressure}>
        <i style={{ width: `${(risk / SQUEEZE.ladder[SQUEEZE.ladder.length - 1]) * 100}%` }} />
      </div>
      <p>
        <b>{risk.toFixed(2)}</b> expected thin picks for {playerName(SQUEEZE.player)}, their {ROLES[SQUEEZE.role].toLowerCase()}, across games three to five.
      </p>
    </article>
  )
}

const POOL_SHOWN = 7

const PoolCard = () => {
  const [game, setGame] = useState(0)
  const used = usedBefore(game)
  return (
    <article className={`${styles.card} ${styles.pool}`}>
      <header>
        <h3>Between games, see what is left</h3>
        <Segmented value={game} options={brief.played.map((_, index) => ({ value: index, label: `Game ${index + 1}` }))} label="Before game" onChange={setGame} />
      </header>
      <ul>
        {settledPools.map(({ player, champions }) => {
          const left = champions.filter((champion) => !used.has(champion)).length
          return (
            <li key={player}>
              <b>{playerName(player)}</b>
              <div>
                {champions.slice(0, POOL_SHOWN).map((champion) => (
                  <ChampionTile key={champion} name={championName(champion)} size={46} className={used.has(champion) ? styles.melted : ''} />
                ))}
              </div>
              <span className={left ? '' : styles.dry}>{left ? `${left} of ${champions.length} left` : 'None left'}</span>
            </li>
          )
        })}
      </ul>
      <footer>
        <p>Cloud9’s likeliest settled champions against FURIA. By game four, Tactical had none.</p>
        <LinkButton to={liveLink}>Play the series</LinkButton>
      </footer>
    </article>
  )
}

const ScrimCard = () => {
  const [index, setIndex] = useState(0)
  const { champions, practice, anchor, anchorGames } = brief.scrims[index]
  return (
    <article className={`${styles.card} ${styles.scrim}`}>
      <h3>Scrim whole drafts, not lone picks</h3>
      <div className={styles.draft} key={index}>
        {champions.map((champion, role) => (
          <span key={role} style={{ animationDelay: `${role * 60}ms` }}>
            <ChampionTile name={championName(champion)} size={62} tone={practice[role] ? 'thin' : 'plain'} />
            {playerName(ours.seats[role].player)}
          </span>
        ))}
      </div>
      <p>
        {championName(anchor[0])} and {championName(anchor[1])} were drafted together in {anchorGames} pro games. Orange is practice, blue is comfort.
      </p>
      <Segmented value={index} options={brief.scrims.map((_, scrim) => ({ value: scrim, label: `${scrim + 1}` }))} label="Scrim" onChange={setIndex} />
    </article>
  )
}

export const Features = () => (
  <section id="features" className={styles.section}>
    <RisingText className={styles.title} text="A week of scrims, *in_the_right_order*" />
    <div className={styles.grid}>
      <article className={`${styles.card} ${styles.lines}`}>
        <h3>See whose ice goes first</h3>
        <ThinLines lines={LINES} games={brief.bestOf} focus={WORST} />
        <p>Chance that each Cloud9 player is on a barely played champion, game by game.</p>
      </article>
      <SqueezeCard />
      <PlanCard />
      <ScrimCard />
      <PoolCard />
      <article className={`${styles.card} ${styles.check}`}>
        <h3>Check it against what happened</h3>
        <Calibration />
        <p>
          {study.forecast.picks.toLocaleString()} late-series picks from {study.forecast.series} series, each forecast using only earlier games.
        </p>
      </article>
      <article className={`${styles.card} ${styles.open}`}>
        <h3>2027’s matches, forecast before they start</h3>
        <LinkButton to="/plan?view=season" look="light">
          Open the season <ArrowRightIcon weight="bold" />
        </LinkButton>
        <p>Not on a pro team? Add your own five inside the planner.</p>
      </article>
    </div>
    <p className={styles.fine}>
      A thin pick is a champion the player has used in fewer than five pro games since January 2025. In testing, {percent(study.forecast.playerList.covered)} of late thin picks were among the five champions we had listed for that player.
    </p>
  </section>
)
