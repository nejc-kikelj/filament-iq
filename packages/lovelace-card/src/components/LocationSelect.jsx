import { getLayout, slotNumbers } from '../layout'

const locations = () => [
  { value: '', label: '— Unassigned —' },
  ...slotNumbers().map(n => ({ value: getLayout().slots[n].location, label: getLayout().slots[n].label })),
  { value: 'Shelf', label: 'Shelf' },
  { value: 'New', label: 'New' },
]

export function LocationSelect({ value, onChange, className = 'fiq-select' }) {
  const LOCATIONS = locations()
  return (
    <select class={className} value={value} onChange={e => onChange(e.target.value)}>
      {LOCATIONS.map(loc => (
        <option key={loc.value} value={loc.value}>{loc.label}</option>
      ))}
      {value && !LOCATIONS.find(l => l.value === value) && (
        <option value={value}>{value}</option>
      )}
    </select>
  )
}
