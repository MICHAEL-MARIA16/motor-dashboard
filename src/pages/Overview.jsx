import React from 'react'
import {
  Zap, Thermometer, Droplets, Activity, AlertTriangle,
  CheckCircle, XCircle, Clock, TrendingUp, TrendingDown,
  Minus, Wrench, Cpu, Wifi, ChevronRight
} from 'lucide-react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import GaugeChart from '../components/shared/GaugeChart'
import { getHealthStatus } from '../data/demoData'
import { format } from 'date-fns'
import './Overview.css'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#111C2E', border: '1px solid #1E2D45', borderRadius: 6, padding: '6px 10px' }}>
      <div style={{ fontSize: '0.68rem', color: '#94A3B8', marginBottom: 2 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ fontSize: '0.78rem', fontWeight: 600, color: p.color || '#22D3EE' }}>
          {p.value?.toFixed ? p.value.toFixed(2) : p.value} {p.unit || ''}
        </div>
      ))}
    </div>
  )
}

function TrendIcon({ series }) {
  if (!series || series.length < 2) return <Minus size={14} />
  const last = series[series.length - 1]?.value
  const prev = series[series.length - 5]?.value
  if (last > prev + 0.05) return <TrendingUp size={14} style={{ color: 'var(--orange)' }} />
  if (last < prev - 0.05) return <TrendingDown size={14} style={{ color: 'var(--green)' }} />
  return <Minus size={14} style={{ color: 'var(--text-muted)' }} />
}

export default function Overview() {
  const {
    readings, healthScore, lastUpdated,
    currentMachine, isDemoMode, thresholds,
    currentSeries, tempSeries, humiditySeries, vibrationSeries,
    alerts, maintenance,
  } = useApp()
  const navigate = useNavigate()

  const status = getHealthStatus(healthScore)
  const statusLabel = status === 'healthy' ? 'Healthy' : status === 'warning' ? 'Warning' : 'Critical'

  const activeAlerts = alerts.filter(a => a.status === 'active')
  const upcomingMaintenance = maintenance.filter(m => m.status === 'scheduled').slice(0, 2)

  const vibEventCount = vibrationSeries.filter(v => v.value === 1).length

  return (
    <div className="page overview-page">
      {/* Header */}
      <div className="overview-header">
        <div>
          <div className="overview-title-row">
            <h1 className="page-title">Industrial Machine Monitoring</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO DATA</span>}
          </div>
          <p className="page-subtitle">
            {currentMachine.name} &nbsp;·&nbsp; {currentMachine.id} &nbsp;·&nbsp;
            Last updated: <span className="mono" style={{ color: 'var(--cyan)' }}>
              {format(new Date(lastUpdated), 'HH:mm:ss')}
            </span>
          </p>
        </div>
        <div className="overview-status-badges">
          <div className={`machine-status-badge machine-status-badge--${currentMachine.status}`}>
            <span className="live-dot" />
            {currentMachine.status === 'running' ? 'Running' : 'Stopped'}
          </div>
          <div className="machine-status-badge machine-status-badge--demo">
            <Cpu size={12} />
            ESP32 DevKit V1
          </div>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="overview-metrics">
        {/* Health Score */}
        <div className="card health-score-card">
          <div className="card-title">Machine Health Score</div>
          <div className="health-score-content">
            <GaugeChart value={healthScore} max={100} size={150} status={status} label={statusLabel} />
            <div className="health-score-info">
              <div className={`health-status-indicator health-status--${status}`}>
                {status === 'healthy' ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                {statusLabel} Operation
              </div>
              <p className="health-score-desc">
                Score calculated from current, temperature and vibration readings against configured thresholds.
              </p>
              {isDemoMode && (
                <p className="health-score-demo-note">
                  Illustrative demo value. Connect hardware for real scoring.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Current */}
        <div className="card metric-card">
          <div className="card-title">Motor Current</div>
          <div className="metric-main">
            <Zap size={20} className="metric-icon metric-icon--blue" />
            <div>
              <div className="metric-value">
                <span className="mono">{readings.current.toFixed(2)}</span>
                <span className="metric-unit">A</span>
              </div>
              <div className={`metric-status ${readings.current > thresholds.current.critical ? 'metric-status--critical' : readings.current > thresholds.current.warning ? 'metric-status--warning' : 'metric-status--normal'}`}>
                {readings.current > thresholds.current.critical ? 'Critical' : readings.current > thresholds.current.warning ? 'Above Normal' : 'Normal'}
              </div>
            </div>
            <div className="metric-trend"><TrendIcon series={currentSeries} /></div>
          </div>
          <div className="metric-sparkline">
            <ResponsiveContainer width="100%" height={40}>
              <AreaChart data={currentSeries.slice(-20)}>
                <defs>
                  <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="url(#cGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="metric-range">
            <span>Warn: {thresholds.current.warning}A</span>
            <span>Crit: {thresholds.current.critical}A</span>
          </div>
        </div>

        {/* Vibration */}
        <div className="card metric-card">
          <div className="card-title">Vibration (SW-420)</div>
          <div className="metric-main">
            <Activity size={20} className={`metric-icon ${readings.vibrationDetected ? 'metric-icon--orange' : 'metric-icon--green'}`} />
            <div>
              <div className="metric-value">
                <span className={readings.vibrationDetected ? 'text-orange' : 'text-green'}>
                  {readings.vibrationDetected ? 'Detected' : 'None'}
                </span>
              </div>
              <div className="metric-status" style={{ color: 'var(--text-muted)' }}>
                {vibEventCount} events in last 60 readings
              </div>
            </div>
          </div>
          <div className="metric-sparkline">
            <ResponsiveContainer width="100%" height={40}>
              <BarChart data={vibrationSeries.slice(-30)}>
                <Bar dataKey="value" fill={readings.vibrationDetected ? '#F59E0B' : '#10B981'} radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="metric-range">
            <span>Event threshold sensor</span>
            <span>Warn: {thresholds.vibrationEvents.warning} events</span>
          </div>
        </div>

        {/* Temperature */}
        <div className="card metric-card">
          <div className="card-title">Temperature (DHT11)</div>
          <div className="metric-main">
            <Thermometer size={20} className={`metric-icon ${readings.temperature > thresholds.temperature.warning ? 'metric-icon--orange' : 'metric-icon--green'}`} />
            <div>
              <div className="metric-value">
                <span className="mono">{readings.temperature.toFixed(1)}</span>
                <span className="metric-unit">°C</span>
              </div>
              <div className={`metric-status ${readings.temperature > thresholds.temperature.critical ? 'metric-status--critical' : readings.temperature > thresholds.temperature.warning ? 'metric-status--warning' : 'metric-status--normal'}`}>
                {readings.temperature > thresholds.temperature.critical ? 'Critical' : readings.temperature > thresholds.temperature.warning ? 'High' : 'Normal'}
              </div>
            </div>
            <div className="metric-trend"><TrendIcon series={tempSeries} /></div>
          </div>
          <div className="metric-sparkline">
            <ResponsiveContainer width="100%" height={40}>
              <AreaChart data={tempSeries.slice(-20)}>
                <defs>
                  <linearGradient id="tGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#F59E0B" fill="url(#tGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="metric-range">
            <span>Warn: {thresholds.temperature.warning}°C</span>
            <span>Crit: {thresholds.temperature.critical}°C</span>
          </div>
        </div>

        {/* Humidity */}
        <div className="card metric-card">
          <div className="card-title">Humidity (DHT11)</div>
          <div className="metric-main">
            <Droplets size={20} className="metric-icon metric-icon--cyan" />
            <div>
              <div className="metric-value">
                <span className="mono">{readings.humidity.toFixed(1)}</span>
                <span className="metric-unit">%RH</span>
              </div>
              <div className="metric-status metric-status--normal">Normal</div>
            </div>
            <div className="metric-trend"><TrendIcon series={humiditySeries} /></div>
          </div>
          <div className="metric-sparkline">
            <ResponsiveContainer width="100%" height={40}>
              <AreaChart data={humiditySeries.slice(-20)}>
                <defs>
                  <linearGradient id="hGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#22D3EE" fill="url(#hGrad)" strokeWidth={1.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="metric-range">
            <span>Warn: {thresholds.humidity.warning}%</span>
            <span>Crit: {thresholds.humidity.critical}%</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="overview-charts">
        <div className="card chart-card">
          <div className="section-header">
            <span className="section-title">Motor Current Over Time</span>
            <span className="chart-unit text-secondary" style={{fontSize:'0.72rem'}}>Amperes (A)</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={currentSeries.slice(-40)}>
              <defs>
                <linearGradient id="cAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} interval={9} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[0, 6]} width={28} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="url(#cAreaGrad)" strokeWidth={2} dot={false} name="Current" unit="A" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <div className="section-header">
            <span className="section-title">Temperature Over Time</span>
            <span className="chart-unit text-secondary" style={{fontSize:'0.72rem'}}>Celsius (°C)</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={tempSeries.slice(-40)}>
              <defs>
                <linearGradient id="tAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 10 }} interval={9} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={[20, 60]} width={28} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#F59E0B" fill="url(#tAreaGrad)" strokeWidth={2} dot={false} name="Temperature" unit="°C" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="overview-bottom">
        {/* Recent Alerts */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Recent Alerts</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/alerts')}>
              View All <ChevronRight size={12} />
            </button>
          </div>
          {activeAlerts.length === 0 ? (
            <div className="empty-state">
              <CheckCircle size={24} style={{ color: 'var(--green)', marginBottom: '0.5rem' }} />
              <p>No active alerts</p>
            </div>
          ) : (
            <div className="alert-list">
              {activeAlerts.slice(0, 3).map(a => (
                <div key={a.id} className={`alert-item alert-item--${a.severity}`}>
                  <AlertTriangle size={14} />
                  <div className="alert-item-content">
                    <div className="alert-item-title">{a.title}</div>
                    <div className="alert-item-time">{format(new Date(a.timestamp), 'dd MMM HH:mm')}</div>
                  </div>
                  <span className={`badge badge-${a.severity === 'warning' ? 'orange' : a.severity === 'critical' ? 'red' : 'blue'}`}>
                    {a.severity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sensor Status */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Sensor Connection</span>
          </div>
          <div className="sensor-status-list">
            {currentMachine.sensors.map(s => (
              <div key={s.id} className="sensor-status-item">
                <div className="live-dot" style={{ background: s.status === 'connected' ? 'var(--green)' : 'var(--red)' }} />
                <div className="sensor-status-info">
                  <div className="sensor-status-name">{s.name}</div>
                  <div className="sensor-status-model">{s.model} · {s.unit}</div>
                </div>
                <span className={`badge ${s.status === 'connected' ? 'badge-green' : 'badge-red'}`}>
                  {isDemoMode ? 'Demo' : s.status}
                </span>
              </div>
            ))}
            <div className="sensor-status-item">
              <div className="live-dot" />
              <div className="sensor-status-info">
                <div className="sensor-status-name">ESP32 DevKit V1</div>
                <div className="sensor-status-model">Controller · Wi-Fi / USB</div>
              </div>
              <span className="badge badge-orange">Not connected</span>
            </div>
          </div>
        </div>

        {/* Maintenance */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">Upcoming Maintenance</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/maintenance')}>
              View All <ChevronRight size={12} />
            </button>
          </div>
          {upcomingMaintenance.length === 0 ? (
            <div className="empty-state"><p>No scheduled maintenance</p></div>
          ) : (
            <div className="maintenance-preview-list">
              {upcomingMaintenance.map(m => (
                <div key={m.id} className="maintenance-preview-item">
                  <div className="maintenance-preview-icon">
                    <Wrench size={14} style={{ color: 'var(--cyan)' }} />
                  </div>
                  <div className="maintenance-preview-info">
                    <div className="maintenance-preview-title">{m.title}</div>
                    <div className="maintenance-preview-date">
                      <Clock size={10} /> {m.scheduledDate}
                    </div>
                  </div>
                  <span className={`badge badge-${m.priority === 'high' ? 'orange' : m.priority === 'medium' ? 'blue' : 'gray'}`}>
                    {m.priority}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
