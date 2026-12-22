// Entity naming differs per printer: ha-bambulab derives IDs from the device
// name, so P1S installs look like p1s_<serial>_* but others do not.
export const printerPrefix = config =>
  String(config?.printer_prefix || `p1s_${config?.printer_serial || 'your_printer_serial'}`).toLowerCase()

// P1S exposes fans as fan.* entities; X2D exposes speeds as sensor.* percentages.
const FAN_SENSORS = { cooling: 'part_fan_speed', chamber: 'exhaust_fan_speed' }

export function fanReading(states, prefix, kind) {
  const fan = states?.[`fan.${prefix}_${kind}_fan`]
  if (fan) return { on: fan.state === 'on', pct: fan.attributes?.percentage ?? 0 }
  const pct = parseFloat(states?.[`sensor.${prefix}_${FAN_SENSORS[kind]}`]?.state) || 0
  return { on: pct > 0, pct }
}
