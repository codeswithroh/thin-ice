import brand from '@/ui/brand.json'
import { championArt } from './champions'
import { ROLES } from './game'

export type CardPick = { champion: string; practice: boolean }
export type PlanCard = { title: string; format: string; headline: string; accent: string; players: string[]; scrims: CardPick[][]; site: string }

const WIDTH = 1600
const MARGIN = 72
const LABEL = 190
const TOP = 432
const TILE = 112
const ROW = 178
const FOOTER = 112
const COLUMN = (WIDTH - MARGIN * 2 - LABEL) / ROLES.length
const LINE = 'rgb(248 240 223 / 0.22)'

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

const loadArt = (name: string) =>
  new Promise<HTMLImageElement | undefined>((resolve) => {
    const src = championArt(name)
    if (!src) return resolve(undefined)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(undefined)
    image.src = src
  })

const loadAll = async (names: string[]) => new Map(await Promise.all([...new Set(names)].map(async (name) => [name, await loadArt(name)] as const)))

const toBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The card could not be drawn'))), 'image/png')
  })

export const drawPlanCard = async ({ title, format, headline, accent, players, scrims, site }: PlanCard) => {
  const [sans, serif, night, blue, signal, sand] = ['--sans', '--serif', '--blue-deep', '--blue', '--signal', '--sand-light'].map(token)
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = TOP + ROW * scrims.length + FOOTER
  const pen = canvas.getContext('2d')!
  const [art] = await Promise.all([loadAll(scrims.flat().map(({ champion }) => champion)), document.fonts.load(`500 40px ${sans}`), document.fonts.load(`360 40px ${serif}`)])

  const write = (text: string, x: number, y: number, font: string, { room, align = 'left', color = sand }: { room?: number; align?: CanvasTextAlign; color?: string } = {}) => {
    pen.font = font
    pen.textAlign = align
    pen.fillStyle = color
    pen.fillText(text, x, y, room)
    return pen.measureText(text).width
  }
  const rule = (y: number) => {
    pen.fillStyle = LINE
    pen.fillRect(MARGIN, y, WIDTH - MARGIN * 2, 2)
  }
  const shape = (path: string, color: string) => {
    pen.fillStyle = color
    pen.fill(new Path2D(path))
  }
  const tile = ({ champion, practice }: CardPick, x: number, y: number) => {
    const image = art.get(champion)
    pen.save()
    pen.beginPath()
    pen.roundRect(x, y, TILE, TILE, 16)
    pen.clip()
    pen.fillStyle = practice ? signal : blue
    pen.fillRect(x, y, TILE, TILE)
    if (image) {
      pen.globalCompositeOperation = 'luminosity'
      pen.drawImage(image, x, y, TILE, TILE)
    }
    pen.restore()
  }
  const swatch = (x: number, label: string, color: string) => {
    pen.fillStyle = color
    pen.beginPath()
    pen.roundRect(x, canvas.height - 72, 26, 26, 6)
    pen.fill()
    return x + 40 + write(label, x + 40, canvas.height - 51, `400 25px ${sans}`)
  }

  pen.fillStyle = night
  pen.fillRect(0, 0, WIDTH, canvas.height)
  pen.save()
  pen.translate(MARGIN - 2, 56)
  shape(brand.cap, sand)
  shape(brand.left, sand)
  shape(brand.slip, signal)
  shape(brand.word, sand)
  shape(brand.dot, signal)
  pen.restore()
  write(format, WIDTH - MARGIN, 102, `400 30px ${sans}`, { align: 'right' })

  write(title, MARGIN, 198, `400 34px ${sans}`, { room: WIDTH - MARGIN * 2 })
  pen.letterSpacing = '-3px'
  const width = write(`${headline} `, MARGIN, 300, `420 84px ${sans}`)
  write(accent, MARGIN + width, 300, `360 88px ${serif}`, { room: WIDTH - MARGIN * 2 - width })
  pen.letterSpacing = '0px'

  const centre = (role: number) => MARGIN + LABEL + COLUMN * (role + 0.5)
  players.forEach((player, role) => {
    write(player, centre(role), 382, `500 30px ${sans}`, { align: 'center', room: COLUMN - 16 })
    write(ROLES[role], centre(role), 414, `400 22px ${sans}`, { align: 'center' })
  })
  scrims.forEach((picks, index) => {
    const y = TOP + ROW * index
    rule(y)
    write(`Scrim ${index + 1}`, MARGIN, y + 98, `500 32px ${sans}`)
    picks.forEach((pick, role) => {
      tile(pick, centre(role) - TILE / 2, y + 16)
      write(pick.champion, centre(role), y + 160, `400 23px ${sans}`, { align: 'center', room: COLUMN - 16 })
    })
  })
  rule(canvas.height - FOOTER)
  swatch(swatch(MARGIN, 'To practise', signal) + 44, 'Already comfortable', blue)
  write(site, WIDTH - MARGIN, canvas.height - 51, `400 25px ${sans}`, { align: 'right' })
  return toBlob(canvas)
}
