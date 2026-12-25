import { XIcon } from '@phosphor-icons/react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Modal.module.css'
import { Tooltip } from './Tooltip'

type ModalProps = { title: string; intro: ReactNode; children: ReactNode; onClose: () => void }

export const Modal = ({ title, intro, children, onClose }: ModalProps) => {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
    heading.current?.focus()
  }, [])

  return (
    <dialog ref={dialog} className={styles.modal} aria-labelledby={id} onClose={onClose} onPointerDown={(event) => event.target === dialog.current && onClose()}>
      <div className={styles.body}>
        <header className={styles.header}>
          <div>
            <h2 ref={heading} id={id} tabIndex={-1}>
              {title}
            </h2>
            <p>{intro}</p>
          </div>
          <Tooltip label="Close">
            <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
              <XIcon weight="bold" />
            </button>
          </Tooltip>
        </header>
        {children}
      </div>
    </dialog>
  )
}
