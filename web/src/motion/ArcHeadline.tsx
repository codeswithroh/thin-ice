import type { CSSProperties } from 'react'
import styles from './motion.module.css'

type ArcHeadlineProps = { lines: string[]; shown: boolean; as?: 'h1' | 'h2'; className?: string }

type Letter = { character: string; serif: boolean }

const lettersOf = (line: string): Letter[] => {
  let serif = false
  return [...line].flatMap((character) => {
    if (character !== '*') return [{ character, serif }]
    serif = !serif
    return []
  })
}

export const ArcHeadline = ({ lines, shown, as: Tag = 'h1', className = '' }: ArcHeadlineProps) => (
  <Tag className={`${styles.arc} ${shown ? styles.shown : ''} ${className}`} aria-label={lines.join(' ').replaceAll('*', '')}>
    {lines.map((line, row) => {
      const letters = lettersOf(line)
      const half = (letters.length - 1) / 2
      let index = 0
      const words = letters.reduce<Letter[][]>((groups, letter) => {
        if (letter.character === ' ') groups.push([])
        else groups[groups.length - 1].push(letter)
        return groups
      }, [[]])
      return (
        <span key={line} className={styles.line} aria-hidden="true">
          {words.map((word, position) => {
            const rendered = word.map(({ character, serif }) => {
              const offset = (index++ - half) / half
              const style = { '--offset': offset, '--delay': `${row * 180 + Math.abs(offset) * 420}ms` } as CSSProperties
              return (
                <span key={index} className={styles.letter} style={style}>
                  {serif ? <em>{character}</em> : character}
                </span>
              )
            })
            index += 1
            return (
              <span key={position} className={styles.group}>
                {rendered}
              </span>
            )
          })}
        </span>
      )
    })}
  </Tag>
)
