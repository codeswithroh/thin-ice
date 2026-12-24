import report from '@data/study.json'

export const study = report

export const THIN_COST = Math.abs(study.late.pointsPerThinPick)
export const THIN_COST_LOW = Math.abs(study.late.high)
export const THIN_COST_HIGH = Math.abs(study.late.low)
