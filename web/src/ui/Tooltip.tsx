import { useId, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import styles from './Tooltip.module.css'

type TooltipProps = { label: ReactNode; children: ReactElement; block?: boolean }

const EDGE = 150

export const Tooltip = ({ label, children, block = false }: TooltipProps) => {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const [spot, setSpot] = useState<{ x: number; y: number; below: boolean }>()

  const open = () => {
    const box = anchor.current?.firstElementChild?.getBoundingClientRect()
    if (!box) return
    const below = box.top < 90
    const x = Math.min(window.innerWidth - EDGE, Math.max(EDGE, box.left + box.width / 2))
    setSpot({ x, y: below ? box.bottom + 10 : box.top - 10, below })
  }
  const close = () => setSpot(undefined)

  return (
    <span ref={anchor} className={block ? styles.block : styles.anchor} aria-describedby={spot ? id : undefined} onPointerEnter={open} onPointerLeave={close} onPointerDown={close} onFocus={open} onBlur={close}>
      {children}
      {spot &&
        createPortal(
          <span id={id} role="tooltip" className={`${styles.bubble} ${spot.below ? styles.below : ''}`} style={{ left: spot.x, top: spot.y }}>
            {label}
          </span>,
          anchor.current?.closest('dialog') ?? document.body,
        )}
    </span>
  )
}
