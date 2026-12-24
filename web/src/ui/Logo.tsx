import type { CSSProperties } from 'react'
import brand from './brand.json'
import styles from './Logo.module.css'

const MARK_SIZE = 68

const Shards = () => (
  <>
    <path className={styles.cap} d={brand.cap} />
    <path className={styles.left} d={brand.left} />
    <path className={styles.slip} d={brand.slip} />
  </>
)

export const Mark = ({ size = 40, spread = 0 }: { size?: number; spread?: number }) => (
  <svg className={styles.mark} style={{ '--spread': spread } as CSSProperties} viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} width={size} height={size} aria-hidden="true">
    <Shards />
  </svg>
)

export const Logo = () => (
  <svg className={`${styles.mark} ${styles.logo}`} viewBox={`0 0 ${brand.W} ${MARK_SIZE}`} role="img" aria-label="Thin Ice">
    <Shards />
    <path d={brand.word} />
    <path className={styles.dot} d={brand.dot} />
  </svg>
)
