import styles from './Segmented.module.css'

type SegmentedProps<Value> = { value: Value; options: { value: Value; label: string }[]; label: string; onChange: (value: Value) => void; disabled?: boolean }

export const Segmented = <Value extends string | number>({ value, options, label, onChange, disabled = false }: SegmentedProps<Value>) => (
  <div className={styles.segmented} role="radiogroup" aria-label={label}>
    {options.map((option) => (
      <button key={option.value} role="radio" aria-checked={option.value === value} disabled={disabled} onClick={() => onChange(option.value)}>
        {option.label}
      </button>
    ))}
  </div>
)
