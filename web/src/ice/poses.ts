import { mix } from '@/lib/format'
import { smooth } from '@/motion/easing'
import type { IceState } from './IceRenderer'

export type Pose = Pick<IceState, 'camera' | 'pitch' | 'hole' | 'fade' | 'waterLevel'> & { thin: number }

const BASE = { hole: 0, fade: 1, waterLevel: 1 }

const pose = (values: Partial<Pose> & Pick<Pose, 'camera' | 'pitch' | 'thin'>): Pose => ({ ...BASE, ...values })

export const POSES = {
  close: pose({ camera: [0, 3.2, -4.2], pitch: 0.6, thin: 0, fade: 0 }),
  hero: pose({ camera: [0, 6.2, -17.5], pitch: 0.13, thin: 0.12 }),
  first: pose({ camera: [0, 9.5, -15.5], pitch: 0.55, thin: 0.12, fade: 0.4 }),
  second: pose({ camera: [2.4, 10.4, -14.6], pitch: 0.62, thin: 0.24, fade: 0 }),
  third: pose({ camera: [-2.4, 11.4, -13.6], pitch: 0.7, thin: 0.45, fade: 0 }),
  fourth: pose({ camera: [2, 12.4, -12.4], pitch: 0.79, thin: 0.68, fade: 0 }),
  fifth: pose({ camera: [0, 13.4, -10.6], pitch: 0.92, thin: 0.96, fade: 0 }),
  break: pose({ camera: [0, 15, -6.5], pitch: 1.18, thin: 1, fade: 0, hole: 0.01 }),
  below: pose({ camera: [0, 17, -4], pitch: 1.34, thin: 1, fade: 0, hole: 46 }),
  refrozen: pose({ camera: [0, 17, -4], pitch: 1.34, thin: 0, fade: 0, waterLevel: 0 }),
  rising: pose({ camera: [0, 13, -12], pitch: 0.7, thin: 0, waterLevel: 0.3 }),
  finale: pose({ camera: [0, 6.2, -17.5], pitch: 0.15, thin: 0 }),
}

export const blend = (from: Pose, to: Pose, amount: number): Pose => {
  const eased = smooth(amount)
  const between = (pick: (value: Pose) => number) => mix(pick(from), pick(to), eased)
  return {
    camera: [between((p) => p.camera[0]), between((p) => p.camera[1]), between((p) => p.camera[2])],
    pitch: between((p) => p.pitch),
    thin: between((p) => p.thin),
    hole: mix(from.hole, to.hole, eased * eased),
    fade: between((p) => p.fade),
    waterLevel: between((p) => p.waterLevel),
  }
}
