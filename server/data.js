export const device = {
  name: '家用充电桩',
  model: 'JISHAN Wall Connector Gen 3',
  serialNumber: 'JSWC3-CN-250816-08',
  installedAt: '2025-08-16T02:00:00.000Z',
  address: '上海市徐汇区龙华中路 1888 号',
  locationDetail: '江湾壹号 B2 层 · A-217 私家车位',
  ratedPower: 7.2,
  voltage: 220,
  maxCurrent: 32,
  network: 'Wi-Fi 已连接 · 信号极佳',
  firmware: '26.10.1',
  lastService: '2026-10-22T02:00:00.000Z',
  warrantyUntil: '2029-08-16T02:00:00.000Z',
  installer: 'JISHAN 能源认证安装团队',
  certificate: '沪电装备 2025-0816-217',
  safety: [
    { label: '漏电保护', value: '正常' },
    { label: '接地监测', value: '正常' },
    { label: '过温保护', value: '已启用' },
    { label: '继电器自检', value: '通过' }
  ]
}

export const tariffs = [
  { start: 0, end: 7, type: 'valley', label: '谷电', price: 0.32 },
  { start: 7, end: 10, type: 'flat', label: '平电', price: 0.58 },
  { start: 10, end: 15, type: 'peak', label: '峰电', price: 1.02 },
  { start: 15, end: 18, type: 'flat', label: '平电', price: 0.58 },
  { start: 18, end: 21, type: 'peak', label: '峰电', price: 1.02 },
  { start: 21, end: 23, type: 'flat', label: '平电', price: 0.58 },
  { start: 23, end: 24, type: 'valley', label: '谷电', price: 0.32 }
]

export function createInitialState() {
  return {
    online: true,
    plugged: true,
    status: 'charging',
    power: 7.04,
    voltage: 220.1,
    current: 31.98,
    soc: 68.4,
    limit: 80,
    temperature: 32.6,
    lastTick: Date.now()
  }
}

export function createInitialSession() {
  return {
    id: `session-${Date.now()}`,
    startedAt: new Date(Date.now() - 72 * 60 * 1000).toISOString(),
    energy: 8.42,
    cost: 2.69
  }
}

export const initialSchedule = {
  enabled: true,
  startTime: '23:00',
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  targetSoc: 80,
  offPeakOnly: true
}

const energies = [11.8, 8.4, 13.2, 9.7, 15.1, 10.6, 12.4, 7.8, 14.3, 11.1, 9.2, 13.7, 10.4, 12.8, 8.9, 14.8]
const days = [1, 2, 4, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29]

export const history = energies.map((energy, index) => {
  const day = new Date()
  day.setDate(day.getDate() - days[index])
  day.setHours(23, 0, 0, 0)
  const durationMinutes = Math.round(energy / 7.02 * 60)
  const end = new Date(day.getTime() + durationMinutes * 60 * 1000)
  const offPeakRatio = Number((.96 - (index % 4) * .07).toFixed(2))
  const effectivePrice = offPeakRatio * .32 + (1 - offPeakRatio) * .58
  const startSoc = 42 + (index * 7) % 23
  return {
    id: `charge-${day.toISOString().slice(0, 10)}`,
    startedAt: day.toISOString(),
    endedAt: end.toISOString(),
    durationMinutes,
    energy,
    cost: Number((energy * effectivePrice).toFixed(2)),
    averagePower: Number((energy / durationMinutes * 60).toFixed(2)),
    offPeakRatio,
    startSoc,
    endSoc: Math.min(90, startSoc + Math.round(energy / 60 * 100)),
    reason: index % 5 === 0 ? '按计划完成' : '达到充电上限'
  }
})
