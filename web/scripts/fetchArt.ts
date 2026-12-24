import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const CDN = 'https://ddragon.leagueoflegends.com'
const SIZE = 112
const BATCH = 12

const readJson = async <Body>(url: string): Promise<Body> => (await fetch(url)).json() as Promise<Body>

const [version] = await readJson<string[]>(`${CDN}/api/versions.json`)
const { data } = await readJson<{ data: Record<string, unknown> }>(`${CDN}/cdn/${version}/data/en_US/champion.json`)
const keys = Object.keys(data).sort()

const saveArt = async (key: string) => {
  const response = await fetch(`${CDN}/cdn/${version}/img/champion/${key}.png`)
  const image = await sharp(Buffer.from(await response.arrayBuffer())).extract({ left: 6, top: 6, width: 108, height: 108 }).resize(SIZE).webp({ quality: 78 }).toBuffer()
  await writeFile(`public/champions/${key}.webp`, image)
}

await mkdir('public/champions', { recursive: true })
for (let start = 0; start < keys.length; start += BATCH) await Promise.all(keys.slice(start, start + BATCH).map(saveArt))
await writeFile('src/lib/championArt.json', `${JSON.stringify(keys)}\n`)
console.log(`Saved ${keys.length} portraits from patch ${version}`)
