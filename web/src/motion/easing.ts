export const smooth = (value: number) => value * value * (3 - 2 * value)
export const settle = (value: number) => 1 - (1 - value) ** 4
