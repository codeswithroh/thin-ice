import { useEffect, useRef, type ReactNode } from 'react'
import { IceRenderer, type Vec2 } from '@/ice/IceRenderer'
import { clamp, mix } from '@/lib/format'
import { Figure } from '@/ui/Figure'
import styles from './BreakScene.module.css'

type BreakSceneProps = { thin: number; broken: boolean; variant: number; children: ReactNode }

const SPOT: Vec2 = [0, 0]
const FIGURE_HEIGHT = 3.2
const OPEN_HOLE = 5.2
const EASE = 0.07
const SINK_EASE = 0.045
const VIEW = { pitch: 0.27, zoom: 1.9, globe: 120, poolSize: 1.15, fade: 0.25, waterLevel: 1 }

const cameraFor = (width: number, height: number): [number, number, number] => {
  const distance = clamp((11 * height) / Math.max(1, width), 13, 21)
  return [0, distance * 0.42, -distance]
}

export const BreakScene = ({ thin, broken, variant, children }: BreakSceneProps) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const skater = useRef<HTMLDivElement>(null)
  const target = useRef({ thin, broken })
  target.current = { thin, broken }

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    let ice: IceRenderer
    try {
      ice = new IceRenderer(element, { ...VIEW, camera: cameraFor(1600, 1000), pools: [SPOT], thin: [0], hole: 0 })
    } catch {
      element.dataset.flat = 'true'
      return
    }
    const observer = new ResizeObserver(() => {
      ice.resize()
      ice.state.camera = cameraFor(element.clientWidth, element.clientHeight)
    })
    observer.observe(element)
    const touch = (event: PointerEvent) => ice.touch(event.clientX, event.clientY)
    window.addEventListener('pointermove', touch, { passive: true })
    let request = 0
    const draw = (now: number) => {
      const goal = target.current
      ice.state.thin = [mix(ice.state.thin[0], goal.broken ? 1 : goal.thin, EASE)]
      ice.state.hole = goal.broken ? mix(ice.state.hole, OPEN_HOLE, SINK_EASE) : ice.state.hole < 0.02 ? 0 : mix(ice.state.hole, 0, EASE * 2)
      ice.render(now)
      const place = skater.current
      if (place) {
        const { x, y, scale } = ice.project(SPOT)
        place.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`
        place.style.setProperty('--height', `${scale * FIGURE_HEIGHT}px`)
        place.style.setProperty('--sink', `${clamp((ice.state.hole - 1) / 3) * 100}%`)
      }
      request = requestAnimationFrame(draw)
    }
    request = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
      window.removeEventListener('pointermove', touch)
      ice.dispose()
    }
  }, [])

  return (
    <div className={styles.scene}>
      <canvas ref={canvas} aria-hidden="true" />
      <div ref={skater} className={styles.skater}>
        <span className={styles.body}>
          <Figure variant={variant} />
        </span>
        <div className={styles.tag}>{children}</div>
      </div>
    </div>
  )
}
