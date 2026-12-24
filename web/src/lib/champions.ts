import art from './championArt.json'

const RENAMED: Record<string, string> = {
  Wukong: 'MonkeyKing',
  'Nunu & Willump': 'Nunu',
  'Renata Glasc': 'Renata',
  LeBlanc: 'Leblanc',
  "Bel'Veth": 'Belveth',
  "Cho'Gath": 'Chogath',
  "Kai'Sa": 'Kaisa',
  "Kha'Zix": 'Khazix',
  "Vel'Koz": 'Velkoz',
}

const available = new Set<string>(art)

export const championKey = (name: string) => RENAMED[name] ?? name.replace(/[^A-Za-z]/g, '')

export const championArt = (name: string) => {
  const key = championKey(name)
  return available.has(key) ? `/champions/${key}.webp` : undefined
}

export const championInitials = (name: string) => {
  const words = name.replace(/['.]/g, ' ').split(/\s+/).filter((word) => /^[A-Z]/.test(word))
  return words.length > 1 ? words.slice(0, 2).map((word) => word[0]).join('') : name.slice(0, 2)
}
