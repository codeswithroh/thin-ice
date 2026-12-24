import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const root = new URL('../', import.meta.url)
const brand = JSON.parse(readFileSync(new URL('src/ui/brand.json', root), 'utf8'))
const BLUE = '#0b3aa8'
const SAND = '#f8f0df'
const SIGNAL = '#f0481c'
const TILE = 64
const MARK = 68

const mark = (colour) => `<path fill="${colour}" d="${brand.cap}${brand.left}"/><path fill="${SIGNAL}" d="${brand.slip}"/>`
const svg = (width, height, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>\n`
const lockup = (colour) => svg(brand.W, MARK, `<title>Thin Ice</title>${mark(colour)}<path fill="${colour}" d="${brand.word}"/><path fill="${SIGNAL}" d="${brand.dot}"/>`)

const tile = (corner, scale) => {
  const inset = (TILE - 65 * scale) / 2
  return svg(TILE, TILE, `<rect width="${TILE}" height="${TILE}" rx="${corner}" fill="${BLUE}"/><g transform="translate(${inset} ${inset}) scale(${scale})">${mark(SAND)}</g>`)
}

const write = (path, content) => writeFileSync(new URL(path, root), content)

mkdirSync(new URL('../docs/brand/', root), { recursive: true })
write('public/favicon.svg', tile(14, 0.76))
write('../docs/brand/logo-on-light.svg', lockup(BLUE))
write('../docs/brand/logo-on-dark.svg', lockup(SAND))
write('../docs/brand/mark.svg', svg(MARK, MARK, mark(BLUE)))
write('../docs/brand/app-icon.svg', tile(0, 0.66))
await sharp(Buffer.from(tile(0, 0.66)), { density: 600 }).resize(180).png().toFile(new URL('public/apple-touch-icon.png', root).pathname)
await sharp(Buffer.from(tile(0, 0.66)), { density: 1200 }).resize(1024).png().toFile(new URL('../docs/brand/app-icon.png', root).pathname)
