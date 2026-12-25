import { CaretUpDownIcon, MagnifyingGlassIcon, PlusIcon } from '@phosphor-icons/react'
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import styles from './Picker.module.css'

export type Option = { id: number; name: string; note: string }

type PickerProps = { value: number; options: Option[]; label: string; onPick: (id: number) => void; display?: string; look?: 'title' | 'quiet' | 'bare'; trigger?: ReactNode; footer?: { label: string; onChoose: () => void } }

const SHOWN = 60

export const Picker = ({ value, options, label, onPick, display, look = 'title', trigger, footer }: PickerProps) => {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const popover = useRef<HTMLDivElement>(null)

  const found = useMemo(() => {
    const wanted = query.trim().toLowerCase()
    return options.filter(({ name }) => name.toLowerCase().includes(wanted)).slice(0, SHOWN)
  }, [options, query])

  useEffect(() => {
    if (!open) return
    if (root.current?.closest('dialog')) popover.current?.scrollIntoView({ block: 'nearest' })
    const dismiss = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  useEffect(() => void list.current?.children[cursor]?.scrollIntoView({ block: 'nearest' }), [cursor])

  const toggle = () => {
    setQuery('')
    setCursor(0)
    setOpen(!open)
  }

  const pick = (option?: Option) => {
    if (!option) return
    setOpen(false)
    if (option.id !== value) onPick(option.id)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape' || event.key === 'Enter') event.preventDefault()
    if (event.key === 'Escape') setOpen(false)
    if (event.key === 'Enter') pick(found[cursor])
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    setCursor((at) => Math.min(found.length - 1, Math.max(0, at + step)))
  }

  return (
    <div ref={root} className={styles.picker}>
      <button type="button" className={`${styles.trigger} ${styles[look]}`} onClick={toggle} aria-expanded={open} aria-haspopup="listbox" aria-label={`${label}: ${display ?? options.find((option) => option.id === value)?.name}`}>
        {trigger ?? (
          <>
            <span>{display ?? options.find((option) => option.id === value)?.name}</span>
            <CaretUpDownIcon weight="bold" />
          </>
        )}
      </button>
      {open && (
        <div ref={popover} className={styles.popover} onKeyDown={onKeyDown}>
          <label className={styles.search}>
            <MagnifyingGlassIcon weight="bold" />
            <input
              autoFocus
              value={query}
              placeholder={label}
              role="combobox"
              aria-expanded="true"
              aria-controls={id}
              aria-label={label}
              onChange={(event) => {
                setQuery(event.target.value)
                setCursor(0)
              }}
            />
          </label>
          <ul ref={list} id={id} role="listbox" aria-label={label}>
            {found.map((option, index) => (
              <li key={option.id} role="option" aria-selected={option.id === value} className={index === cursor ? styles.cursor : ''} onPointerMove={() => setCursor(index)} onClick={() => pick(option)}>
                {option.name}
                <span>{option.note}</span>
              </li>
            ))}
            {!found.length && <li className={styles.none}>No match for “{query}”</li>}
          </ul>
          {footer && (
            <button
              type="button"
              className={styles.footer}
              onClick={() => {
                setOpen(false)
                footer.onChoose()
              }}
            >
              <PlusIcon weight="bold" /> {footer.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
