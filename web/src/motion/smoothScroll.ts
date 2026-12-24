import Lenis from 'lenis'
import { useEffect, useRef, type RefObject } from 'react'

type Frame = (now: number) => void

const frames = new Set<Frame>()
let lenis: Lenis | undefined
let request = 0

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const tick = (now: number) => {
  lenis?.raf(now)
  frames.forEach((frame) => frame(now))
  request = requestAnimationFrame(tick)
}

export const useSmoothScroll = () => {
  useEffect(() => {
    lenis = prefersStill() ? undefined : new Lenis({ lerp: 0.095, wheelMultiplier: 0.95 })
    request = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(request)
      lenis?.destroy()
      lenis = undefined
    }
  }, [])
}

export const holdScroll = (held: boolean) => {
  if (held) lenis?.stop()
  else lenis?.start()
}

export const scrollToElement = (selector: string) => {
  if (lenis) lenis.scrollTo(selector, { duration: 1.6 })
  else document.querySelector(selector)?.scrollIntoView()
}

export const useFrame = (frame: Frame) => {
  const latest = useRef(frame)
  latest.current = frame
  useEffect(() => {
    const run: Frame = (now) => latest.current(now)
    frames.add(run)
    return () => void frames.delete(run)
  }, [])
}

export const sectionProgress = (element: HTMLElement) => {
  const { top, height } = element.getBoundingClientRect()
  return -top / Math.max(1, height - window.innerHeight)
}

export const entryProgress = (element: HTMLElement) => {
  const { top } = element.getBoundingClientRect()
  return 1 - top / window.innerHeight
}

export const useProgress = (ref: RefObject<HTMLElement | null>, measure: typeof sectionProgress, apply: (progress: number) => void) => {
  const last = useRef(Number.NaN)
  useFrame(() => {
    if (!ref.current) return
    const progress = measure(ref.current)
    if (Math.abs(progress - last.current) < 0.0004) return
    last.current = progress
    apply(progress)
  })
}
