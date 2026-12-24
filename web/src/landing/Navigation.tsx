import { ArrowRightIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { loadDirectory } from '@/engine/client'
import { scrollToElement, useFrame } from '@/motion/smoothScroll'
import { LinkButton } from '@/ui/Button'
import { Logo } from '@/ui/Logo'
import styles from './Navigation.module.css'

const LINKS = [
  ['games', 'Why game five'],
  ['proof', 'A real series'],
  ['features', 'What it does'],
] as const

type NavigationProps = { arrived: boolean }

export const Navigation = ({ arrived }: NavigationProps) => {
  const [docked, setDocked] = useState(false)
  const [ending, setEnding] = useState(false)

  useFrame(() => {
    setDocked(window.scrollY > window.innerHeight * 0.7)
    setEnding(window.scrollY > document.body.scrollHeight - window.innerHeight * 2.4)
  })

  useEffect(() => {
    if (docked) void loadDirectory()
  }, [docked])

  const jump = (id: string) => (event: React.MouseEvent) => {
    event.preventDefault()
    scrollToElement(`#${id}`)
  }

  return (
    <>
      <header className={`${styles.header} ${arrived ? styles.shown : ''}`}>
        <a href="#top" aria-label="Thin Ice, back to the top" onClick={jump('top')}>
          <Logo />
        </a>
        <nav aria-label="Sections">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={jump(id)}>
              {label}
            </a>
          ))}
        </nav>
        <LinkButton to="/plan" look="light">
          Plan a series
        </LinkButton>
      </header>
      <nav aria-label="Shortcuts" className={`${styles.dock} ${docked && !ending ? styles.up : ''}`}>
        <a href="#top" aria-label="Thin Ice, back to the top" onClick={jump('top')}>
          <Logo />
        </a>
        <LinkButton to="/plan" look="light">
          Plan a series <ArrowRightIcon weight="bold" />
        </LinkButton>
      </nav>
    </>
  )
}
