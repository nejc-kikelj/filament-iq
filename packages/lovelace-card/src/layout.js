// Slot layout from card config. Defaults match upstream (AMS slots 1-4, AMS HT 5-7, external 8);
// `ht_units` and `external_slots` mirror the backend's ams_units.
const build = (config) => {
  const htCount = config?.ht_units ?? 3
  const externalSlots = config?.external_slots ?? [8]
  const slots = {}
  for (const n of [1, 2, 3, 4]) {
    slots[n] = { unit: 'AMS 2 Pro', ams: 0, tray: n - 1, label: `AMS 1 · Slot ${n}`, short: `Slot ${n}`, location: `AMS1_Slot${n}` }
  }
  const htNames = []
  for (let i = 0; i < htCount; i++) {
    const n = 5 + i
    htNames.push(`HT${i + 1}`)
    slots[n] = { unit: `HT${i + 1}`, ams: 128 + i, tray: 0, label: `HT${i + 1} · Slot ${n}`, short: `HT${i + 1}`, location: `AMS${128 + i}_Slot1` }
  }
  externalSlots.forEach((n, i) => {
    const suffix = i === 0 ? '' : String(i + 1)
    const label = i === 0 ? 'External' : `External ${i + 1}`
    slots[n] = { unit: 'external', ams: 255 - i, tray: 0, label, short: label, location: `External${suffix}` }
  })
  return { slots, htNames, externalSlots }
}

let current = build({})

export const setLayout = config => { current = build(config) }
export const getLayout = () => current
export const isExternal = n => current.externalSlots.includes(n)
export const slotNumbers = () => Object.keys(current.slots).map(Number).sort((a, b) => a - b)
export const slotByLocation = location => slotNumbers().find(n => current.slots[n].location === location)
