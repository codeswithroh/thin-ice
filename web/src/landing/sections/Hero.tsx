import { ArrowRightIcon } from '@phosphor-icons/react'
import { useRef } from 'react'
import { loadDirectory } from '@/engine/client'
import { ArcHeadline } from '@/motion/ArcHeadline'
import { scrollToElement, sectionProgress, useProgress } from '@/motion/smoothScroll'
import { Button, LinkButton } from '@/ui/Button'
import styles from './Hero.module.css'

type HeroProps = { arrived: boolean }

export const Hero = ({ arrived }: HeroProps) => {
  const content = useRef<HTMLDivElement>(null)
  const section = useRef<HTMLElement>(null)

  useProgress(section, sectionProgress, () => {
    if (!content.current) return
    const away = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.55)))
    content.current.style.transform = `translateY(${away * -90}px) scale(${1 - away * 0.06})`
    content.current.style.opacity = String(1 - away)
  })

  return (
    <section ref={section} id="top" className={styles.hero}>
      <div ref={content} className={styles.content}>
        <ArcHeadline lines={['Game five is played', 'on *thin ice*']} shown={arrived} className={styles.title} />
        <div className={`${styles.rest} ${arrived ? styles.shown : ''}`}>
          <p>In a Fearless series every champion can be played once. Thin Ice shows which of your players runs out first, and what to scrim this week so they don’t.</p>
          <div className={styles.actions}>
            <LinkButton to="/plan" onIntent={() => void loadDirectory()}>
              Plan a series <ArrowRightIcon weight="bold" />
            </LinkButton>
            <Button look="light" onClick={() => scrollToElement('#proof')}>
              See a real one
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
