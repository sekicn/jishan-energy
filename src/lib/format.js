export const number = (value, digits = 1) => Number(value || 0).toFixed(digits)
export const money = (value) => `¥${Number(value || 0).toFixed(2)}`
export const percent = (value) => `${Math.round(Number(value || 0))}%`

export function duration(minutes) {
  const value = Math.max(0, Math.round(minutes || 0))
  const hours = Math.floor(value / 60)
  const rest = value % 60
  return hours ? `${hours} 小时 ${rest} 分钟` : `${rest} 分钟`
}

export function remainingTime(hours) {
  if (!Number.isFinite(hours) || hours <= 0) return '—'
  return duration(hours * 60)
}

export function shortDate(value) {
  return new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' }).format(new Date(value))
}

export function fullDate(value) {
  return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(value))
}

export function time(value) {
  return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value))
}
