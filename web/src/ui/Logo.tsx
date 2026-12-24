import styles from './Logo.module.css'

export const Logo = () => (
  <span className={styles.logo}>
    <svg viewBox="0 0 40 30" aria-hidden="true">
      <ellipse cx="20" cy="20" rx="18.500" ry="8" strokeDasharray="22 4 12 3" />
      <ellipse cx="20" cy="20" rx="10.500" ry="4.300" strokeDasharray="12 3 7 2" />
      <path d="M20 1.500a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM16.800 9h6.400l.8 7h-1.600l-.6 4.500h-3.600L17.600 16H16z" />
    </svg>
    Thin Ice
  </span>
)
