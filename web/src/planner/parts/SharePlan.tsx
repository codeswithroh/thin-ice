import type { BriefView } from '@engine'
import { CopySimpleIcon, DownloadSimpleIcon, ImageSquareIcon } from '@phosphor-icons/react'
import { useEffect, useMemo, useState } from 'react'
import { plural } from '@/lib/format'
import { BLOCK_GAMES } from '@/lib/game'
import { drawPlanCard } from '@/lib/planCard'
import { Button, DownloadButton } from '@/ui/Button'
import { Modal } from '@/ui/Modal'
import { useCopied } from '@/ui/useCopied'
import { usePlanner } from '../state/PlannerContext'
import styles from './SharePlan.module.css'

type SharePlanProps = { brief: BriefView; removed: number; onClose: () => void }

const CAN_COPY_IMAGES = typeof ClipboardItem !== 'undefined'

const fileName = (title: string) => `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-scrims.png`

export const SharePlan = ({ brief, removed, onClose }: SharePlanProps) => {
  const { names, plan } = usePlanner()
  const { copied, copy } = useCopied<'image' | 'text'>()
  const [card, setCard] = useState<{ blob: Blob; url: string }>()
  const [note, setNote] = useState('')
  const title = `${names.team(plan.team)} against ${names.team(plan.against)}`
  const headline = plural(brief.plan.length, 'champion')

  const details = useMemo(
    () => ({
      title,
      format: `Best of ${brief.bestOf}`,
      headline: `${headline},`,
      accent: `${removed.toFixed(1)} fewer thin picks`,
      players: brief.sides[0].seats.map(({ player }) => names.player(player)),
      scrims: brief.scrims.map(({ champions, practice }) => champions.map((champion, role) => ({ champion: names.champion(champion), practice: practice[role] }))),
      site: window.location.host,
    }),
    [brief, headline, names, removed, title],
  )

  useEffect(() => {
    let current = true
    let url = ''
    drawPlanCard(details).then(
      (blob) => {
        if (!current) return
        url = URL.createObjectURL(blob)
        setCard({ blob, url })
      },
      () => current && setNote('The picture couldn’t be drawn in this browser. The text version still works.'),
    )
    return () => {
      current = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [details])

  const asText = () => {
    const steps = brief.plan.map(({ player, champion, experience }, index) => `${index + 1}. ${names.player(player)}: ${names.champion(champion)}, ${BLOCK_GAMES} scrims (${plural(experience, 'game')} so far)`)
    const drafts = details.scrims.map((picks, index) => `Scrim ${index + 1}: ${picks.map(({ champion, practice }) => `${champion}${practice ? '*' : ''}`).join(', ')}`)
    return [`${title}, best of ${brief.bestOf}`, ...steps, '', ...drafts, '* to practise', '', window.location.href].join('\n')
  }
  const attempt = (key: 'image' | 'text', data: string | ClipboardItem) => copy(key, data).then(() => setNote(''), () => setNote('Your browser blocked the clipboard. Download the picture instead.'))

  return (
    <Modal title="Send it to the team" intro="One picture with every scrim draft, ready for the team chat." onClose={onClose}>
      <div className={styles.frame} tabIndex={0} role="group" aria-label="Plan picture" aria-busy={!card && !note}>
        {card && <img src={card.url} alt={`${title}: ${plural(brief.scrims.length, 'scrim draft')} covering ${headline}`} />}
      </div>
      <p role="status" className={styles.note}>
        {note}
      </p>
      <footer className={styles.actions}>
        {CAN_COPY_IMAGES && (
          <Button disabled={!card} onClick={() => card && void attempt('image', new ClipboardItem({ 'image/png': card.blob }))}>
            <ImageSquareIcon weight="bold" /> {copied === 'image' ? 'Copied' : 'Copy picture'}
          </Button>
        )}
        {card && (
          <DownloadButton look="outline" href={card.url} download={fileName(title)}>
            <DownloadSimpleIcon weight="bold" /> Download
          </DownloadButton>
        )}
        <Button look="outline" onClick={() => void attempt('text', asText())}>
          <CopySimpleIcon weight="bold" /> {copied === 'text' ? 'Copied' : 'Copy as text'}
        </Button>
      </footer>
    </Modal>
  )
}
