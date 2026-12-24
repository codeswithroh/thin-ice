export const DAY_MS = 86_400_000

export const percent = (share: number) => `${Math.round(share * 100)}%`

export const shortDate = (day: number) =>
  new Date(day * DAY_MS).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

export const today = () => Date.now() / DAY_MS

const localFormat = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-US', options)
  return (day: number) => format.format(day * DAY_MS)
}

export const localDate = localFormat({ weekday: 'long', month: 'long', day: 'numeric' })
export const localTime = localFormat({ hour: 'numeric', minute: '2-digit' })

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? '' : 's'}`

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
