import { useEffect, useRef, type CSSProperties } from 'react'
import { IceRenderer, type Vec2 } from '@/ice/IceRenderer'
import { clamp, mix, percent } from '@/lib/format'
import { ROLES } from '@/lib/game'
import { Figure } from '@/ui/Figure'
import styles from './Rink.module.css'

export type Skater = { key: number; name: string; thin: number }

type RinkProps = { skaters: Skater[]; selected?: number; onSelect: (index: number) => void; label: string; covered?: number }

const SPACING = 4.3
const SPOTS: Vec2[] = [
  [-2 * SPACING, 1.1],
  [-SPACING, -0.5],
  [0, 0.9],
  [SPACING, -0.5],
  [2 * SPACING, 1.1],
]
const FIGURE_HEIGHT = 2.5
const EASE = 0.075
const PITCH = 0.3
const ZOOM = 1.9
const HALF_WIDTH = 11.6

const cameraFor = (width: number, height: number, covered: number): [number, number, number] => {
  const open = width - covered > width * 0.4 ? covered : 0
  const distance = Math.max(12.5, (HALF_WIDTH * ZOOM * height) / Math.max(1, width - open))
  return [(open * distance) / (ZOOM * height), 1.2 + distance * 0.37, -distance]
}

export const Rink = ({ skaters, selected, onSelect, label, covered = 0 }: RinkProps) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const places = useRef<(HTMLButtonElement | null)[]>([])
  const targets = useRef<number[]>([])
  targets.current = skaters.map(({ thin }) => thin)
  const hidden = useRef(covered)
  hidden.current = covered

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let ice: IceRenderer
    try {
      ice = new IceRenderer(element, { camera: cameraFor(1600, 1000, 0), pitch: PITCH, zoom: ZOOM, globe: 120, pools: SPOTS, thin: SPOTS.map(() => 0), poolSize: 0.38, hole: 0, fade: 0.4, waterLevel: 1 })
    } catch {
      element.dataset.flat = 'true'
      return
    }
    const aim = () => cameraFor(element.clientWidth, Math.max(1, element.clientHeight), hidden.current)
    const observer = new ResizeObserver(() => {
      ice.resize()
      ice.state.camera = aim()
    })
    observer.observe(element)
    const touch = (event: PointerEvent) => ice.touch(event.clientX, event.clientY)
    element.parentElement?.addEventListener('pointermove', touch, { passive: true })
    let request = 0
    const draw = (now: number) => {
      ice.state.thin = ice.state.thin.map((value, index) => mix(value, targets.current[index] ?? 0, EASE))
      const goal = aim()
      ice.state.camera = [mix(ice.state.camera[0], goal[0], EASE), mix(ice.state.camera[1], goal[1], EASE), mix(ice.state.camera[2], goal[2], EASE)]
      ice.render(now)
      SPOTS.forEach((spot, index) => {
        const place = places.current[index]
        if (!place) return
        const { x, y, scale } = ice.project(spot)
        const sink = clamp((ice.state.thin[index] - 0.35) / 0.65)
        place.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`
        place.style.setProperty('--height', `${scale * FIGURE_HEIGHT}px`)
        place.style.setProperty('--sink', `${sink * 38}%`)
      })
      request = requestAnimationFrame(draw)
    }
    request = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
      element.parentElement?.removeEventListener('pointermove', touch)
      ice.dispose()
    }
  }, [])

  return (
    <div className={styles.rink} role="group" aria-label={label}>
      <canvas ref={canvas} aria-hidden="true" />
      {skaters.map(({ key, name, thin }, index) => (
        <button
          key={`${index}-${key}`}
          ref={(element) => void (places.current[index] = element)}
          className={`${styles.skater} ${selected === index ? styles.selected : ''}`}
          onClick={() => onSelect(index)}
          aria-pressed={selected === index}
          aria-label={`${name}, ${ROLES[index]}, ${percent(thin)} chance of a barely played champion`}
          style={{ '--order': index } as CSSProperties}
        >
          <span className={styles.body}>
            <Figure variant={index % 3} />
          </span>
          <span className={styles.tag}>
            <b className={thin >= 0.5 ? styles.hot : ''}>{percent(thin)}</b>
            {name}
          </span>
        </button>
      ))}
    </div>
  )
}
