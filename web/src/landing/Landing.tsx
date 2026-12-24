import { useCallback, useEffect, useRef, useState } from 'react'
import { loadDirectory } from '@/engine/client'
import { POSES } from '@/ice/poses'
import { StageScene, type Keyframe } from '@/ice/StageScene'
import { drafts } from '@/lib/caseStudy'
import { holdScroll, useSmoothScroll } from '@/motion/smoothScroll'
import styles from './Landing.module.css'
import { Loader } from './Loader'
import { Navigation } from './Navigation'
import { Cost } from './sections/Cost'
import { Countdown } from './sections/Countdown'
import { Features } from './sections/Features'
import { Finale } from './sections/Finale'
import { Hero } from './sections/Hero'
import { Proof } from './sections/Proof'

const KEYFRAMES: Keyframe[] = [
  { section: 'top', at: 0, anchor: 'top', pose: POSES.hero },
  { section: 'games', at: 0, anchor: 'top', pose: POSES.first },
  { section: 'games', at: 0.24, anchor: 'top', pose: POSES.second },
  { section: 'games', at: 0.44, anchor: 'top', pose: POSES.third },
  { section: 'games', at: 0.64, anchor: 'top', pose: POSES.fourth },
  { section: 'games', at: 0.84, anchor: 'top', pose: POSES.fifth },
  { section: 'games', at: 1, anchor: 'top', pose: POSES.break },
  { section: 'cost', at: 0.12, anchor: 'top', pose: POSES.below },
  { section: 'cost', at: 1, anchor: 'bottom', pose: POSES.below },
  { section: 'proof', at: 0.32, anchor: 'bottom', pose: POSES.refrozen },
  { section: 'finale', at: 0.1, anchor: 'bottom', pose: POSES.refrozen },
  { section: 'finale', at: 0.55, anchor: 'bottom', pose: POSES.rising },
  { section: 'finale', at: 1, anchor: 'bottom', pose: POSES.finale },
]

const WAVES = drafts.map(({ names }) => names)

export const Landing = () => {
  const [arrived, setArrived] = useState(false)
  const waveProgress = useRef(0)
  useSmoothScroll()

  useEffect(() => holdScroll(!arrived), [arrived])

  const arrive = useCallback(() => {
    setArrived(true)
    requestIdleCallback?.(() => void loadDirectory())
  }, [])

  return (
    <div className={styles.page}>
      <Loader onDone={arrive} />
      <StageScene keyframes={KEYFRAMES} arrived={arrived} waves={WAVES} waveProgress={waveProgress} />
      <Navigation arrived={arrived} />
      <main className={styles.content}>
        <Hero arrived={arrived} />
        <Countdown progress={waveProgress} />
        <Cost />
        <Proof />
        <Features />
        <Finale />
      </main>
    </div>
  )
}
