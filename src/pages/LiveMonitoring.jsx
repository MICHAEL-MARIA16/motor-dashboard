import React, { useState } from 'react'
import {
  Play, Pause, Activity, Thermometer, Droplets, Zap,
  RefreshCw, Wifi, WifiOff, AlertTriangle, CheckCircle, Clock
} from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts'
import { useApp } from '../context/AppContext'
import { format } from 'date-fns'
import './LiveMonitoring.css'

const TIME_RANGES = [
  { label: '5 min', key: '5m', points: 60 },
  { label: '30 min', key: '30m', points: 60 },
  { label: '1 hour', key: '1h', points: 60 },
  { label: '24 hours', key: '24h', points: 60 },
]

function TooltipContent({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#111C2E', border: '1px solid #1E2D45', borderRadius: 6, padding: '6px 10px' }}>
      <div style={{ fontSize: '0.68rem', color: '#94A3B8', marginBottom: 2 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '0.78rem', fontWeight: 600, color: p.stroke || p.fill || '#22D3EE' }}>
          {typeof p.value === 'number' ? p.value.toFixed(3) : p.value}
          {' '}{p.unit || ''}
        </div>
      ))}
    </div>
  )
}

export default function LiveMonitoring() {
  const {
    readings, lastUpdated, isDemoMode, isMonitoring, setIsMonitoring,
    currentSeries, tempSeries, humiditySeries, vibrationSeries,
    thresholds,
  } = useApp()
  const [timeRange, setTimeRange] = useState('5m')

  const vibEventCount = vibrationSeries.filter(v => v.value === 1).length

  return (
    <div className="page live-page">
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h1 className="page-title">Live Machine Monitoring</h1>
              {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO DATA</span>}
            </div>
            <p className="page-subtitle">
              Real-time sensor readings · Refreshing every 5s ·
              Last data: <span className="mono" style={{ color: 'var(--cyan)' }}>
                {format(new Date(lastUpdated), 'HH:mm:ss')}
              </span>
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {/* Time Range */}
            <div className="time-range-selector">
              {TIME_RANGES.map(tr => (
                <button
                  key={tr.key}
                  className={`time-range-btn ${timeRange === tr.key ? 'active' : ''}`}
                  onClick={() => setTimeRange(tr.key)}
                >
                  {tr.label}
                </button>
              ))}
            </div>
            {/* Monitor toggle */}
            <button
              className={`btn ${isMonitoring ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => setIsMonitoring(m => !m)}
            >
              {isMonitoring ? <><Pause size={14} />Pause</> : <><Play size={14} />Resume</>}
            </button>
          </div>
        </div>
      </div>

      {/* Live Reading Cards */}
      <div className="live-cards">
        {/* Current */}
        <div className={`card live-reading-card ${readings.current > thresholds.current.critical ? 'live-card--critical' : readings.current > thresholds.current.warning ? 'live-card--warning' : 'live-card--normal'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div className="live-card-label"><Zap size={13} /> Motor Current</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {isMonitoring && <div className="live-dot" />}
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>ACS712</span>
            </div>
          </div>
          <div className="live-card-value">
            <span className="mono">{readings.current.toFixed(3)}</span>
            <span className="live-card-unit">A</span>
          </div>
          <div className="live-card-status">
            {readings.current > thresholds.current.critical ? '⚠ Critical – Inspect immediately' :
             readings.current > thresholds.current.warning ? '⚠ Above warning threshold' :
             '✓ Normal operating range'}
          </div>
        </div>

        {/* Temperature */}
        <div className={`card live-reading-card ${readings.temperature > thresholds.temperature.critical ? 'live-card--critical' : readings.temperature > thresholds.temperature.warning ? 'live-card--warning' : 'live-card--normal'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div className="live-card-label"><Thermometer size={13} /> Temperature</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {isMonitoring && <div className="live-dot" />}
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DHT11</span>
            </div>
          </div>
          <div className="live-card-value">
            <span className="mono">{readings.temperature.toFixed(1)}</span>
            <span className="live-card-unit">°C</span>
          </div>
          <div className="live-card-status">
            {readings.temperature > thresholds.temperature.critical ? '⚠ Critical – Check cooling' :
             readings.temperature > thresholds.temperature.warning ? '⚠ Elevated – Monitor closely' :
             '✓ Normal operating range'}
          </div>
        </div>

        {/* Humidity */}
        <div className="card live-reading-card live-card--normal">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div className="live-card-label"><Droplets size={13} /> Humidity</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {isMonitoring && <div className="live-dot" />}
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DHT11</span>
            </div>
          </div>
          <div className="live-card-value">
            <span className="mono">{readings.humidity.toFixed(1)}</span>
            <span className="live-card-unit">%RH</span>
          </div>
          <div className="live-card-status">✓ Normal</div>
        </div>

        {/* Vibration */}
        <div className={`card live-reading-card ${readings.vibrationDetected ? 'live-card--warning' : 'live-card--normal'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div className="live-card-label"><Activity size={13} /> Vibration</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              {isMonitoring && <div className={`live-dot ${readings.vibrationDetected ? 'warning' : ''}`} />}
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>SW-420</span>
            </div>
          </div>
          <div className={`live-card-value ${readings.vibrationDetected ? 'text-orange' : 'text-green'}`} style={{ fontSize: '1.4rem' }}>
            {readings.vibrationDetected ? 'EVENT' : 'CLEAR'}
          </div>
          <div className="live-card-status">
            {vibEventCount} events detected this session
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="live-charts-grid">
        {/* Current Chart */}
        <div className="card live-chart-card">
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>
            <span className="section-title">Motor Current (A)</span>
            <div className="live-chart-legend">
              <span className="legend-dot" style={{ background: '#3B82F6' }} />
              <span>Live</span>
              <span className="legend-line" style={{ borderColor: '#F59E0B' }} />
              <span>Warn {thresholds.current.warning}A</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={currentSeries}>
              <defs>
                <linearGradient id="liveCurrentGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 9 }} interval={14} />
              <YAxis tick={{ fill: '#64748B', fontSize: 9 }} domain={[0, 6]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <ReferenceLine y={thresholds.current.warning} stroke="#F59E0B" strokeDasharray="4 4" strokeWidth={1} />
              <ReferenceLine y={thresholds.current.critical} stroke="#EF4444" strokeDasharray="4 4" strokeWidth={1} />
              <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="url(#liveCurrentGrad)" strokeWidth={2} dot={false} unit="A" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Temperature Chart */}
        <div className="card live-chart-card">
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>
            <span className="section-title">Temperature (°C)</span>
            <div className="live-chart-legend">
              <span className="legend-dot" style={{ background: '#F59E0B' }} />
              <span>Live</span>
              <span className="legend-line" style={{ borderColor: '#EF4444' }} />
              <span>Warn {thresholds.temperature.warning}°C</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={tempSeries}>
              <defs>
                <linearGradient id="liveTempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 9 }} interval={14} />
              <YAxis tick={{ fill: '#64748B', fontSize: 9 }} domain={[20, 60]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <ReferenceLine y={thresholds.temperature.warning} stroke="#F59E0B" strokeDasharray="4 4" strokeWidth={1} />
              <ReferenceLine y={thresholds.temperature.critical} stroke="#EF4444" strokeDasharray="4 4" strokeWidth={1} />
              <Area type="monotone" dataKey="value" stroke="#F59E0B" fill="url(#liveTempGrad)" strokeWidth={2} dot={false} unit="°C" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Humidity Chart */}
        <div className="card live-chart-card">
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>
            <span className="section-title">Humidity (%RH)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={humiditySeries}>
              <defs>
                <linearGradient id="liveHumGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 9 }} interval={14} />
              <YAxis tick={{ fill: '#64748B', fontSize: 9 }} domain={[20, 100]} width={28} />
              <Tooltip content={<TooltipContent />} />
              <Area type="monotone" dataKey="value" stroke="#22D3EE" fill="url(#liveHumGrad)" strokeWidth={2} dot={false} unit="%" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Vibration Chart */}
        <div className="card live-chart-card">
          <div className="section-header" style={{ marginBottom: '0.75rem' }}>
            <span className="section-title">Vibration Events (SW-420)</span>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              Event detection · Not amplitude measurement
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={vibrationSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 9 }} interval={14} />
              <YAxis tick={{ fill: '#64748B', fontSize: 9 }} domain={[0, 1]} ticks={[0, 1]} width={22} />
              <Tooltip content={<TooltipContent />} />
              <Bar dataKey="value" fill="#F59E0B" radius={[2, 2, 0, 0]} name="Vibration" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
