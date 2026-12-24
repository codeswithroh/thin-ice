import { MinusIcon, PlusIcon } from '@phosphor-icons/react'
import styles from './Stepper.module.css'

type StepperProps = { value: number; min: number; max: number; unit: string; onChange: (value: number) => void }

export const Stepper = ({ value, min, max, unit, onChange }: StepperProps) => (
  <div className={styles.stepper}>
    <button aria-label={`One ${unit} fewer`} onClick={() => onChange(value - 1)} disabled={value <= min}>
      <MinusIcon weight="bold" />
    </button>
    <output aria-label={`${value} ${unit}s`}>{value}</output>
    <button aria-label={`One ${unit} more`} onClick={() => onChange(value + 1)} disabled={value >= max}>
      <PlusIcon weight="bold" />
    </button>
  </div>
)
