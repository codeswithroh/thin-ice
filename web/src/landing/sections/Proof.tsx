import { ArrowRightIcon, CrosshairSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { brief, caseLink, championName, drafts, planRank, plannedAndDrafted, playerName, stairs, theirs, teamName } from '@/lib/caseStudy'
import { shortDate } from '@/lib/format'
import { isThin, ROLES } from '@/lib/game'
import { RisingText } from '@/motion/RisingText'
import { LinkButton } from '@/ui/Button'
import { ChampionTile } from '@/ui/ChampionTile'
import styles from './Proof.module.css'

const DEEP = 20
const LAST_GAME = drafts.length - 1

export const Proof = () => {
  const [selected, setSelected] = useState(LAST_GAME)
  const [first] = stairs
  return (
    <section id="proof" className={styles.section}>
      <RisingText className={styles.title} text={`The night before Cloud9 played *${teamName(theirs.team)}*`} />
      <div className={styles.intro}>
        <p>
          We gave Thin Ice only the games played before {shortDate(brief.day)}. Asked what Cloud9 should scrim, it put {first.player} on {first.champion} first. {first.player} had {first.experience} pro games on it.
        </p>
        <p>
          In game four, with the season on the line, {first.player} played {first.champion}.
        </p>
      </div>
      <figure className={styles.board}>
        <div className={styles.tabs} role="tablist" aria-label="Games in the series">
          {drafts.map(({ won }, index) => (
            <button key={index} role="tab" aria-selected={index === selected} onClick={() => setSelected(index)} onPointerEnter={() => setSelected(index)}>
              Game {index + 1}
              <span>{won ? 'Won' : 'Lost'}</span>
            </button>
          ))}
        </div>
        <div className={styles.columns}>
          {drafts[selected].picks.map((pick) => {
            const rank = planRank(pick.player, pick.champion)
            const thin = isThin(pick.experience)
            return (
              <div key={pick.role} className={styles.column}>
                <div className={styles.shaft}>
                  <div className={`${styles.ice} ${thin ? styles.thin : ''}`} style={{ height: `${Math.min(1, (pick.experience + 0.6) / DEEP) * 100}%` }}>
                    <span className={styles.rider}>
                      <ChampionTile key={pick.champion} name={championName(pick.champion)} size={74} tone={thin ? 'thin' : 'plain'} className={styles.portrait} />
                    </span>
                  </div>
                </div>
                <b>{playerName(pick.player)}</b>
                <span>
                  {championName(pick.champion)}, {pick.experience} {pick.experience === 1 ? 'game' : 'games'}
                </span>
                <span className={styles.flag}>
                  {rank !== undefined && (
                    <>
                      <CrosshairSimpleIcon weight="bold" /> No. {rank + 1} on the scrim list
                    </>
                  )}
                </span>
                <span className="visually-hidden">{ROLES[pick.role]}</span>
              </div>
            )
          })}
        </div>
      </figure>
      <div className={styles.outro}>
        <p>
          {plannedAndDrafted} of its {stairs.length} suggestions were drafted in that series. That shows the forecast worked here. It doesn’t show that more practice would have changed the result.
        </p>
        <LinkButton to={caseLink} look="outline">
          Open this series <ArrowRightIcon weight="bold" />
        </LinkButton>
      </div>
    </section>
  )
}
