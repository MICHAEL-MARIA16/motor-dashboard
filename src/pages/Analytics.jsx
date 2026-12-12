import React, { useState } from 'react'
import {
  BarChart2, TrendingUp, Download, Calendar, AlertTriangle,
  Activity, Thermometer, Droplets, Zap, CheckCircle
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  Legend, ComposedChart
} from 'recharts'
import { useApp } from '../context/AppContext'
import { generateDailyHistory, generateCurrentSeries, generateTemperatureSeries } from '../data/demoData'
import { format, subDays } from 'date-fns'
import './Analytics.css'

const FILTERS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
]

function TooltipContent({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#111C2E', border: '1px solid #1E2D45', borderRadius: 6, padding: '8px 12px' }}>
      <div style={{ fontSize: '0.68rem', color: '#94A3B8', marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '0.78rem', fontWeight: 600, color: p.color || '#22D3EE', marginBottom: 2 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
          {' '}{p.unit || ''}
        </div>
      ))}
    </div>
  )
}

function downloadCSV(data, filename) {
  if (!data.length) return
  const headers = Object.keys(data[0]).join(',')
  const rows = data.map(row => Object.values(row).join(',')).join('\n')
  const csv = `${headers}\n${rows}`
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Analytics() {
  const { isDemoMode, currentMachine, currentSeries, tempSeries, humiditySeries, vibrationSeries } = useApp()
  const [filter, setFilter] = useState('weekly')
  const [dateRange, setDateRange] = useState({
    from: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    to: format(new Date(), 'yyyy-MM-dd'),
  })

  const dailyHistory = generateDailyHistory(filter === 'monthly' ? 30 : filter === 'weekly' ? 7 : 1)

  const summaryStats = {
    avgCurrent: (dailyHistory.reduce((s, d) => s + d.avgCurrent, 0) / dailyHistory.length).toFixed(2),
    avgTemp: (dailyHistory.reduce((s, d) => s + d.avgTemp, 0) / dailyHistory.length).toFixed(1),
    avgHumidity: (dailyHistory.reduce((s, d) => s + d.avgHumidity, 0) / dailyHistory.length).toFixed(1),
    totalVibEvents: dailyHistory.reduce((s, d) => s + d.vibrationEvents, 0),
    avgHealth: Math.round(dailyHistory.reduce((s, d) => s + d.healthScore, 0) / dailyHistory.length),
    avgUptime: Math.round(dailyHistory.reduce((s, d) => s + d.uptime, 0) / dailyHistory.length),
  }

  const csvData = dailyHistory.map(d => ({
    date: format(new Date(d.time), 'yyyy-MM-dd'),
    avg_current_A: d.avgCurrent,
    avg_temperature_C: d.avgTemp,
    avg_humidity_pct: d.avgHumidity,
    vibration_events: d.vibrationEvents,
    uptime_pct: d.uptime,
    health_score: d.healthScore,
  }))

  return (
    <div className="page analytics-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">Analytics &amp; Historical Data</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO DATA</span>}
          </div>
          <p className="page-subtitle">{currentMachine.name} · Historical sensor trends and performance analysis</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => downloadCSV(csvData, `machineiq-${currentMachine.id}-analytics.csv`)}>
            <Download size={14} />CSV Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="analytics-filters">
        <div className="time-range-selector">
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={`time-range-btn ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
          <input type="date" className="input" style={{ width: 140 }} value={dateRange.from}
            onChange={e => setDateRange(r => ({ ...r, from: e.target.value }))} />
          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>to</span>
          <input type="date" className="input" style={{ width: 140 }} value={dateRange.to}
            onChange={e => setDateRange(r => ({ ...r, to: e.target.value }))} />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="analytics-summary">
        {[
          { label: 'Avg Current', value: `${summaryStats.avgCurrent} A`, icon: <Zap size={14} />, color: 'var(--electric-blue)' },
          { label: 'Avg Temperature', value: `${summaryStats.avgTemp} °C`, icon: <Thermometer size={14} />, color: 'var(--orange)' },
          { label: 'Avg Humidity', value: `${summaryStats.avgHumidity} %`, icon: <Droplets size={14} />, color: 'var(--cyan)' },
          { label: 'Vibration Events', value: summaryStats.totalVibEvents, icon: <Activity size={14} />, color: 'var(--orange)' },
          { label: 'Avg Health Score', value: `${summaryStats.avgHealth}%`, icon: <CheckCircle size={14} />, color: 'var(--green)' },
          { label: 'Avg Uptime', value: `${summaryStats.avgUptime}%`, icon: <TrendingUp size={14} />, color: 'var(--green)' },
        ].map(item => (
          <div key={item.label} className="card analytics-stat-card">
            <div className="analytics-stat-icon" style={{ color: item.color }}>{item.icon}</div>
            <div className="analytics-stat-value">{item.value}</div>
            <div className="analytics-stat-label">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="analytics-charts">
        {/* Current Trend */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Motor Current Trend (A)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dailyHistory}>
              <defs>
                <linearGradient id="acGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 6]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <Area type="monotone" dataKey="avgCurrent" stroke="#3B82F6" fill="url(#acGrad)" strokeWidth={2} dot={{ r: 3, fill: '#3B82F6' }} name="Avg Current" unit="A" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature Trend */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Temperature Trend (°C)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dailyHistory}>
              <defs>
                <linearGradient id="atGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[20, 60]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <Area type="monotone" dataKey="avgTemp" stroke="#F59E0B" fill="url(#atGrad)" strokeWidth={2} dot={{ r: 3, fill: '#F59E0B' }} name="Avg Temp" unit="°C" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Humidity Trend */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Humidity Trend (%RH)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dailyHistory}>
              <defs>
                <linearGradient id="ahGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[20, 100]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <Area type="monotone" dataKey="avgHumidity" stroke="#22D3EE" fill="url(#ahGrad)" strokeWidth={2} dot={{ r: 3, fill: '#22D3EE' }} name="Avg Humidity" unit="%" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Vibration Events */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Daily Vibration Events</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dailyHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} width={24} />
              <Tooltip content={<TooltipContent />} />
              <Bar dataKey="vibrationEvents" fill="#F59E0B" radius={[3, 3, 0, 0]} name="Vibration Events" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Health Score */}
        <div className="card analytics-span2">
          <div className="section-header">
            <span className="section-title">Machine Health Score &amp; Uptime</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={dailyHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 100]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: '0.72rem', paddingTop: '8px' }} />
              <Bar dataKey="uptime" fill="rgba(16,185,129,0.25)" radius={[3,3,0,0]} name="Uptime %" unit="%" />
              <Line type="monotone" dataKey="healthScore" stroke="#22D3EE" strokeWidth={2.5} dot={{ r: 3, fill: '#22D3EE' }} name="Health Score" unit="%" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="card">
        <div className="section-header">
          <span className="section-title">Historical Data Table</span>
          <button className="btn btn-secondary btn-sm" onClick={() => downloadCSV(csvData, `machineiq-data.csv`)}>
            <Download size={12} />Export CSV
          </button>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Avg Current (A)</th>
                <th>Avg Temp (°C)</th>
                <th>Avg Humidity (%)</th>
                <th>Vibration Events</th>
                <th>Uptime (%)</th>
                <th>Health Score</th>
              </tr>
            </thead>
            <tbody>
              {dailyHistory.map((row, i) => (
                <tr key={i}>
                  <td className="mono">{format(new Date(row.time), 'yyyy-MM-dd')}</td>
                  <td className="mono">{row.avgCurrent.toFixed(2)}</td>
                  <td className="mono">{row.avgTemp.toFixed(1)}</td>
                  <td className="mono">{row.avgHumidity.toFixed(1)}</td>
                  <td>
                    <span className={`badge badge-${row.vibrationEvents > 8 ? 'orange' : 'gray'}`}>
                      {row.vibrationEvents}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${row.uptime >= 95 ? 'green' : row.uptime >= 80 ? 'orange' : 'red'}`}>
                      {row.uptime}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${row.healthScore >= 75 ? 'green' : row.healthScore >= 50 ? 'orange' : 'red'}`}>
                      {row.healthScore}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
