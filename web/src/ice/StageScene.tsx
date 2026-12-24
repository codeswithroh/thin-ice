import { useEffect, useRef, type RefObject } from 'react'
import { clamp } from '@/lib/format'
import { settle } from '@/motion/easing'
import { prefersStill, useFrame } from '@/motion/smoothScroll'
import { ChampionTile } from '@/ui/ChampionTile'
import { Figure } from '@/ui/Figure'
import { IceRenderer, type Vec2 } from './IceRenderer'
import { blend, POSES, type Pose } from './poses'
import styles from './StageScene.module.css'

export type Keyframe = { section: string; at: number; anchor: 'top' | 'bottom'; pose: Pose }

type StageSceneProps = {
  keyframes: Keyframe[]
  arrived: boolean
  waves: string[][]
  waveProgress: RefObject<number>
}

const INTRO_MS = 2600
const POOL_SIZE = 2.1
const TILES_PER_WAVE = 10
const FIGURE_HEIGHT = 3.1

const scrollSpot = ({ section, at, anchor }: Keyframe) => {
  const box = document.getElementById(section)?.getBoundingClientRect()
  if (!box) return 0
  const travel = anchor === 'top' ? box.height - window.innerHeight : box.height
  return box.top + window.scrollY + at * travel - (anchor === 'bottom' ? window.innerHeight : 0)
}

const tileSpot = (index: number, wave: number, turn: number): Vec2 => {
  const angle = (index / TILES_PER_WAVE) * Math.PI * 2 + wave * 0.32 + turn
  const radius = 4 + wave * 1.75
  return [Math.cos(angle) * radius, Math.sin(angle) * radius]
}

export const StageScene = ({ keyframes, arrived, waves, waveProgress }: StageSceneProps) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const tiles = useRef<HTMLDivElement>(null)
  const renderer = useRef<IceRenderer>(undefined)
  const arrival = useRef<number>(undefined)

  useEffect(() => {
    if (!canvas.current) return
    try {
      renderer.current = new IceRenderer(canvas.current, { ...POSES.close, zoom: 1.9, globe: 120, pools: [[0, 0]], thin: [0], poolSize: POOL_SIZE })
    } catch {
      canvas.current.dataset.flat = 'true'
      return
    }
    const resize = () => renderer.current?.resize()
    const touch = (event: PointerEvent) => renderer.current?.touch(event.clientX, event.clientY)
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', touch, { passive: true })
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', touch)
      renderer.current?.dispose()
    }
  }, [])

  const poseAtScroll = (): Pose => {
    const spots = keyframes.map((frame) => ({ pose: frame.pose, y: scrollSpot(frame) }))
    const next = spots.findIndex(({ y }) => y > window.scrollY)
    if (next === 0) return spots[0].pose
    if (next < 0) return spots[spots.length - 1].pose
    const from = spots[next - 1]
    const to = spots[next]
    return blend(from.pose, to.pose, clamp((window.scrollY - from.y) / Math.max(1, to.y - from.y)))
  }

  const placeFigure = (ice: IceRenderer) => {
    const element = figure.current
    if (!element) return
    const spot = ice.project([0, 0])
    const upright = Math.cos(ice.state.pitch)
    const sunk = clamp(ice.state.hole / 3)
    const height = spot.scale * FIGURE_HEIGHT * (0.35 + 0.65 * upright)
    element.style.transform = `translate(${spot.x}px, ${spot.y}px) translate(-50%, -96%) scale(${1 - sunk})`
    element.style.height = `${height}px`
    element.style.opacity = String((1 - sunk) * clamp(ice.state.waterLevel * 1.6 - 0.4))
  }

  const placeTiles = (ice: IceRenderer, now: number) => {
    const progress = waveProgress.current ?? 0
    const host = tiles.current
    if (!host) return
    const visible = progress > 0.02 && progress < 4.9
    host.style.visibility = visible ? 'visible' : 'hidden'
    if (!visible) return
    const turn = progress * 0.34 + (prefersStill() ? 0 : now * 0.00003)
    ;[...host.children].forEach((child, order) => {
      const wave = Math.floor(order / TILES_PER_WAVE)
      const index = order % TILES_PER_WAVE
      const entered = settle(clamp(progress * 2.4 - index * 0.06 - wave * 0.1))
      const leaving = clamp((progress - wave - 0.72) * 3.4 - index * 0.11)
      const spot = ice.project(tileSpot(index, wave, turn))
      const size = (spot.scale / 34) * entered * (1 - leaving * 0.75)
      const element = child as HTMLElement
      element.style.transform = `translate(${spot.x}px, ${spot.y + leaving * 34}px) translate(-50%, -88%) rotate(${leaving * (index % 2 ? 38 : -38)}deg) scale(${size})`
      element.style.opacity = String(entered * (1 - leaving))
      element.style.zIndex = String(Math.round(spot.scale))
    })
  }

  useFrame((now) => {
    const ice = renderer.current
    if (!ice || document.hidden) return
    if (arrived) arrival.current ??= now
    const intro = prefersStill() ? 1 : clamp((now - (arrival.current ?? now)) / INTRO_MS)
    const target = poseAtScroll()
    const { thin, ...pose } = intro < 1 ? blend(POSES.close, target, settle(intro)) : target
    Object.assign(ice.state, pose, { thin: [thin] })
    ice.render(now)
    placeFigure(ice)
    placeTiles(ice, now)
  })

  return (
    <div className={styles.stage} aria-hidden="true">
      <canvas ref={canvas} className={styles.canvas} />
      <div ref={figure} className={styles.figure}>
        <Figure />
      </div>
      <div ref={tiles} className={styles.tiles}>
        {waves.flatMap((wave, order) => wave.map((name) => (
          <span key={`${order}-${name}`} className={styles.token}>
            <ChampionTile name={name} size={46} />
          </span>
        )))}
      </div>
    </div>
  )
}
