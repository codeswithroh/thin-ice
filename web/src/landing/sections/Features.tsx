import { ArrowRightIcon, MinusIcon, PlusIcon, ProhibitIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Calibration } from '@/charts/Calibration'
import { RiskStairs } from '@/charts/RiskStairs'
import { ThinLines } from '@/charts/ThinLines'
import { brief, championName, ours, playerName, stairs, startingRisk, teamName, theirs } from '@/lib/caseStudy'
import { percent } from '@/lib/format'
import { ROLES } from '@/lib/game'
import { study } from '@/lib/study'
import { RisingText } from '@/motion/RisingText'
import { LinkButton } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import styles from './Features.module.css'

const LINES = ours.seats.map((seat) => ({ key: String(seat.player), name: playerName(seat.player), thin: seat.thin }))
const [SQUEEZE] = brief.squeezes
const WORST = String([...ours.seats].sort((a, b) => b.lateThin - a.lateThin)[0].player)

const PlanCard = () => {
  const [blocks, setBlocks] = useState(5)
  const chosen = stairs.slice(0, blocks)
  const change = (by: number) => () => setBlocks((value) => Math.min(stairs.length, Math.max(1, value + by)))
  return (
    <article className={`${styles.card} ${styles.plan}`}>
      <header>
        <h3>Tell it how many scrim blocks you have</h3>
        <div className={styles.stepper}>
          <button aria-label="One block fewer" onClick={change(-1)} disabled={blocks === 1}>
            <MinusIcon weight="bold" />
          </button>
          <output>{blocks}</output>
          <button aria-label="One block more" onClick={change(1)} disabled={blocks === stairs.length}>
            <PlusIcon weight="bold" />
          </button>
        </div>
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
  const risk = [SQUEEZE.ladder[0], ...SQUEEZE.ladder.slice(1)][banned]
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
      <article className={`${styles.card} ${styles.check}`}>
        <h3>Check it against what happened</h3>
        <Calibration />
        <p>
          {study.forecast.picks.toLocaleString()} late-series picks from {study.forecast.series} series, each forecast using only earlier games.
        </p>
      </article>
      <article className={`${styles.card} ${styles.open}`}>
        <h3>Your team, your next opponent, in about a second</h3>
        <LinkButton to="/plan" look="light">
          Plan a series <ArrowRightIcon weight="bold" />
        </LinkButton>
      </article>
    </div>
    <p className={styles.fine}>
      A thin pick is a champion the player has used in fewer than five pro games since January 2025. In testing, {percent(study.forecast.playerList.covered)} of late thin picks were among the five champions we had listed for that player.
    </p>
  </section>
)
