import express from 'express'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { control, getHistory, getSnapshot, setChargeLimit, setDemoState, setSchedule } from './simulator.js'

const app = express()
const port = Number(process.env.PORT || 3001)
const dirname = path.dirname(fileURLToPath(import.meta.url))
const dist = path.resolve(dirname, '../dist')

app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (_request, response) => response.json({ ok: true, service: 'JISHAN Energy API', mode: 'simulation' }))
app.get('/api/charger', (_request, response) => response.json(getSnapshot()))
app.post('/api/charger/demo-state', (request, response) => response.json(setDemoState(request.body.state)))
app.post('/api/charger/control', (request, response) => response.json(control(request.body.action)))
app.put('/api/charger/charge-limit', (request, response) => response.json(setChargeLimit(request.body.limit)))
app.put('/api/charger/schedule', (request, response) => response.json(setSchedule(request.body.schedule)))
app.get('/api/charging/history', (request, response) => response.json(getHistory(request.query.range || 'week')))
app.use('/api', (_request, response) => response.status(404).json({ message: '接口不存在' }))

if (existsSync(dist)) {
  app.use(express.static(dist))
  app.use((request, response, next) => {
    if (request.method !== 'GET') return next()
    response.sendFile(path.join(dist, 'index.html'))
  })
}

app.use((error, _request, response, _next) => {
  response.status(error.status || 500).json({ message: error.status ? error.message : '服务暂时不可用，请稍后重试' })
})

app.listen(port, '0.0.0.0', () => {
  console.log(`JISHAN Energy API listening on http://localhost:${port}`)
})
