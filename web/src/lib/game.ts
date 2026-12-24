export const THIN_BELOW = 5
export const LATE_FROM = 2
export const ESTABLISHED = 40
export const BLOCK_GAMES = 5
export const ROLES = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'] as const
export const GAMES = [0, 1, 2, 3, 4]

export type Risk = 'solid' | 'worn' | 'thin'

export const riskOf = (chance: number): Risk => (chance >= 0.5 ? 'thin' : chance >= 0.3 ? 'worn' : 'solid')

export const isThin = (experience: number) => experience < THIN_BELOW
