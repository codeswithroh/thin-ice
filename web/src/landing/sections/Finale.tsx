import { ArrowRightIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { ArcHeadline } from '@/motion/ArcHeadline'
import { sectionProgress, useProgress } from '@/motion/smoothScroll'
import { LinkButton } from '@/ui/Button'
import styles from './Finale.module.css'

const REPOSITORY = 'https://github.com/codeswithroh/thin-ice'

export const Finale = () => {
  const section = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  useProgress(section, sectionProgress, (progress) => setNear(progress > 0.72))
  return (
    <section ref={section} id="finale" className={styles.finale}>
      <div className={styles.pin}>
        <ArcHeadline as="h2" lines={['Be ready', 'for *game five*']} shown={near} className={styles.title} />
        <div className={`${styles.action} ${near ? styles.shown : ''}`}>
          <LinkButton to="/plan" look="light">
            Plan a series <ArrowRightIcon weight="bold" />
          </LinkButton>
        </div>
        <footer className={styles.footer}>
          <p>
            Match data from <a href="https://lol.fandom.com">Leaguepedia</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. <a href={REPOSITORY}>Source on GitHub</a>.
          </p>
          <p>
            Thin Ice isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
          </p>
        </footer>
      </div>
    </section>
  )
}
