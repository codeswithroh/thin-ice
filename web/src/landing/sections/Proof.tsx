import { ArrowRightIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { DraftBoard } from '@/charts/DraftBoard'
import { brief, caseLink, championName, drafts, planRank, plannedAndDrafted, playerName, stairs, theirs, teamName } from '@/lib/caseStudy'
import { shortDate } from '@/lib/format'
import { RisingText } from '@/motion/RisingText'
import { LinkButton } from '@/ui/Button'
import styles from './Proof.module.css'

const LAST_GAME = drafts.length - 1

export const Proof = () => {
  const [selected, setSelected] = useState(LAST_GAME)
  const [first] = stairs
  const columns = drafts[selected].picks.map((pick) => {
    const rank = planRank(pick.player, pick.champion)
    return {
      role: pick.role,
      player: playerName(pick.player),
      champion: championName(pick.champion),
      experience: pick.experience,
      flag: rank === undefined ? undefined : `No. ${rank + 1} on the scrim list`,
    }
  })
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
        <DraftBoard columns={columns} />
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
