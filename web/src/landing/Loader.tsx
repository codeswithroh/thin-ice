import { useEffect, useRef, useState } from 'react'
import { drafts } from '@/lib/caseStudy'
import { championArt } from '@/lib/champions'
import { prefersStill } from '@/motion/smoothScroll'
import styles from './Loader.module.css'

type LoaderProps = { onDone: () => void }

const MIN_STEP = 2.2
const TIMEOUT_MS = 6000

const loadImage = (source: string) =>
  new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = image.onerror = () => resolve()
    image.src = source
  })

const assets = () => [
  document.fonts.load('400 40px "Host Grotesk Variable"'),
  document.fonts.load('400 40px "Newsreader Variable"'),
  ...drafts.flatMap(({ names }) => names).map((name) => loadImage(championArt(name) ?? '')),
]

export const Loader = ({ onDone }: LoaderProps) => {
  const [shown, setShown] = useState(0)
  const [gone, setGone] = useState(false)
  const loaded = useRef(0)

  useEffect(() => {
    const waiting = assets()
    let done = 0
    waiting.forEach((asset) => void Promise.resolve(asset).finally(() => (loaded.current = (++done / waiting.length) * 100)))
    const giveUp = setTimeout(() => (loaded.current = 100), TIMEOUT_MS)
    return () => clearTimeout(giveUp)
  }, [])

  useEffect(() => {
    if (shown >= 100) {
      onDone()
      const removal = setTimeout(() => setGone(true), 1000)
      return () => clearTimeout(removal)
    }
    const step = requestAnimationFrame(() => setShown((value) => Math.min(100, prefersStill() ? 100 : Math.min(loaded.current, value + MIN_STEP))))
    return () => cancelAnimationFrame(step)
  }, [shown, onDone, loaded.current])

  useEffect(() => {
    const poll = setInterval(() => setShown((value) => (value < loaded.current ? value + 0.01 : value)), 60)
    return () => clearInterval(poll)
  }, [])

  if (gone) return null
  return (
    <div className={`${styles.loader} ${shown >= 100 ? styles.done : ''}`} role="status" aria-label="Loading">
      <span className={styles.number}>{Math.floor(shown)}</span>
      <svg viewBox="0 0 200 80" aria-hidden="true">
        {[92, 68, 44, 20].map((radius, index) => (
          <ellipse key={radius} cx="100" cy="40" rx={radius} ry={radius * 0.36} pathLength={100} strokeDasharray={`${Math.max(0, Math.min(100, shown * 1.6 - index * 18))} 100`} />
        ))}
      </svg>
    </div>
  )
}
