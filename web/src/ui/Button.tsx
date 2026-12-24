import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'wouter'
import styles from './Button.module.css'

type Look = 'solid' | 'light' | 'outline'

type LinkButtonProps = { to: string; look?: Look; children: ReactNode; onIntent?: () => void }

export const LinkButton = ({ to, look = 'solid', children, onIntent }: LinkButtonProps) => (
  <Link href={to} className={`${styles.button} ${styles[look]}`} onPointerEnter={onIntent} onFocus={onIntent}>
    {children}
  </Link>
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }

export const Button = ({ look = 'solid', className = '', ...rest }: ButtonProps) => <button type="button" className={`${styles.button} ${styles[look]} ${className}`} {...rest} />
