export function parseMoney(value) {
  const m = /^(\d{1,9}|\d{1,3}(?:,\d{3}){1,2})(?:\.(\d{1,2}))?$/.exec(value)
  if (!m) throw Error('Use a non-negative amount with up to two decimal places.')
  return Number(m[1].replaceAll(',', '') + (m[2] || '').padEnd(2, '0'))
}
export function formatMoney(paisa) {
  if (!Number.isSafeInteger(paisa)) throw Error('Invalid amount.')
  const digits = String(Math.abs(paisa)).padStart(3,'0')
  return (paisa < 0 ? '-' : '') + digits.slice(0,-2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + digits.slice(-2)
}
export const rupees = n => 'Rs ' + formatMoney(n).replace(/\.00$/, '')
