import { Fragment, useRef } from 'react'
import { clamp } from '@/lib/format'
import { settle } from './easing'
import { entryProgress, useProgress } from './smoothScroll'
import styles from './motion.module.css'

type RisingTextProps = { text: string; as?: 'h2' | 'p'; className?: string }

const START = 0.12
const SPAN = 0.42
const OVERLAP = 5

export const RisingText = ({ text, as: Tag = 'h2', className = '' }: RisingTextProps) => {
  const ref = useRef<HTMLHeadingElement>(null)
  const words = text.split(' ')
  useProgress(ref, entryProgress, (progress) => {
    const along = clamp((progress - START) / SPAN) * (words.length + OVERLAP)
    ref.current?.querySelectorAll<HTMLElement>('[data-word]').forEach((word, index) => {
      const shown = settle(clamp((along - index) / OVERLAP))
      word.style.opacity = String(shown)
      word.style.transform = `translateY(${(1 - shown) * 0.9}em) rotate(${(1 - shown) * (index % 2 ? 5 : -5)}deg)`
    })
  })
  return (
    <Tag ref={ref} className={className}>
      {words.map((word, index) => {
        const serif = word.startsWith('*')
        const content = word.replaceAll('*', '').replaceAll('_', ' ')
        return (
          <Fragment key={index}>
            <span data-word className={styles.word}>
              {serif ? <em>{content}</em> : content}
            </span>{' '}
          </Fragment>
        )
      })}
    </Tag>
  )
}
