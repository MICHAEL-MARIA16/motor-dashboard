import React, { useState } from 'react'
import {
  FileText, Download, Printer, Calendar, AlertTriangle,
  CheckCircle, Zap, Thermometer, Activity, Droplets, Cpu
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { useApp } from '../context/AppContext'
import { generateDailyHistory, getHealthStatus } from '../data/demoData'
import { format, subDays, parseISO } from 'date-fns'
import './Reports.css'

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

export default function Reports() {
  const {
    currentMachine, isDemoMode, readings, healthScore,
    alerts, maintenance, thresholds,
  } = useApp()

  const [period, setPeriod] = useState('7d')
  const [generating, setGenerating] = useState(false)
  const [reportGenerated, setReportGenerated] = useState(false)

  const days = period === '24h' ? 1 : period === '7d' ? 7 : period === '30d' ? 30 : 7
  const history = generateDailyHistory(days)
  const status = getHealthStatus(healthScore)

  const reportAlerts = alerts.slice(0, 10)
  const reportMaintenance = maintenance.filter(m => m.status === 'completed')

  const summaryStats = {
    avgCurrent: (history.reduce((s, d) => s + d.avgCurrent, 0) / history.length).toFixed(2),
    avgTemp: (history.reduce((s, d) => s + d.avgTemp, 0) / history.length).toFixed(1),
    avgHumidity: (history.reduce((s, d) => s + d.avgHumidity, 0) / history.length).toFixed(1),
    totalVibEvents: history.reduce((s, d) => s + d.vibrationEvents, 0),
    avgHealth: Math.round(history.reduce((s, d) => s + d.healthScore, 0) / history.length),
    avgUptime: Math.round(history.reduce((s, d) => s + d.uptime, 0) / history.length),
  }

  function handleGenerate() {
    setGenerating(true)
    setTimeout(() => {
      setGenerating(false)
      setReportGenerated(true)
    }, 1200)
  }

  function handlePrint() {
    window.print()
  }

  function handleCSV() {
    const csvData = history.map(d => ({
      date: format(new Date(d.time), 'yyyy-MM-dd'),
      avg_current_A: d.avgCurrent,
      avg_temperature_C: d.avgTemp,
      avg_humidity_pct: d.avgHumidity,
      vibration_events: d.vibrationEvents,
      uptime_pct: d.uptime,
      health_score: d.healthScore,
    }))
    downloadCSV(csvData, `machineiq-report-${currentMachine.id}-${format(new Date(), 'yyyyMMdd')}.csv`)
  }

  return (
    <div className="page reports-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">Report Generation</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO DATA</span>}
          </div>
          <p className="page-subtitle">Generate and export professional machine health reports</p>
        </div>
      </div>

      <div className="reports-layout">
        {/* Controls */}
        <div className="card reports-controls">
          <div className="card-title">Report Configuration</div>

          <div className="form-group">
            <label className="label">Machine</label>
            <div style={{ padding: '0.5rem 0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', border: '1px solid var(--border-color)' }}>
              {currentMachine.name} · {currentMachine.id}
            </div>
          </div>

          <div className="form-group">
            <label className="label">Reporting Period</label>
            <select className="select" value={period} onChange={e => { setPeriod(e.target.value); setReportGenerated(false) }}>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          <div className="form-group">
            <label className="label">Sections Included</label>
            {[
              'Machine Information', 'Sensor Readings', 'Current Trends',
              'Temperature Trends', 'Vibration Events', 'Alerts Summary',
              'Machine Condition', 'Maintenance History'
            ].map(s => (
              <label key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', marginBottom: '0.3rem', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: 'var(--cyan)' }} />
                {s}
              </label>
            ))}
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleGenerate} disabled={generating}>
            {generating
              ? <><span className="animate-spin" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%' }} />Generating…</>
              : <><FileText size={14} />Generate Report</>
            }
          </button>

          {reportGenerated && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button className="btn btn-secondary" style={{ justifyContent: 'center' }} onClick={handleCSV}>
                <Download size={14} />Download CSV
              </button>
              <button className="btn btn-secondary" style={{ justifyContent: 'center' }} onClick={handlePrint}>
                <Printer size={14} />Print Report
              </button>
            </div>
          )}
        </div>

        {/* Report Preview */}
        <div className="reports-preview" id="report-preview">
          <div className="card report-document">
            {/* Report Header */}
            <div className="report-header">
              <div className="report-logo">
                <div className="report-logo-icon">
                  <Zap size={18} style={{ color: '#0B1220' }} />
                </div>
                <div>
                  <div className="report-logo-name">MachineIQ</div>
                  <div className="report-logo-tag">Machine Health Monitoring Platform</div>
                </div>
              </div>
              <div className="report-meta">
                <div className="report-meta-item">
                  <span className="report-meta-key">Report Date</span>
                  <span className="report-meta-val">{format(new Date(), 'dd MMMM yyyy')}</span>
                </div>
                <div className="report-meta-item">
                  <span className="report-meta-key">Period</span>
                  <span className="report-meta-val">
                    {period === '24h' ? 'Last 24 Hours' : period === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
                  </span>
                </div>
                <div className="report-meta-item">
                  <span className="report-meta-key">Status</span>
                  <span className={`badge badge-${isDemoMode ? 'orange' : 'green'}`}>{isDemoMode ? 'Demo Data' : 'Live Data'}</span>
                </div>
              </div>
            </div>

            <hr className="divider" />

            {/* Machine Info */}
            <div className="report-section">
              <h3 className="report-section-title">1. Machine Identification</h3>
              <div className="report-info-grid">
                {[
                  { k: 'Machine Name', v: currentMachine.name },
                  { k: 'Machine ID', v: currentMachine.id },
                  { k: 'Category', v: currentMachine.category },
                  { k: 'Location', v: currentMachine.location },
                  { k: 'Controller', v: currentMachine.controller },
                  { k: 'Installation Date', v: currentMachine.installDate },
                ].map(item => (
                  <div key={item.k} className="report-info-row">
                    <span className="report-info-key">{item.k}</span>
                    <span className="report-info-val">{item.v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Condition Summary */}
            <div className="report-section">
              <h3 className="report-section-title">2. Machine Condition Summary</h3>
              <div className={`report-condition-card report-condition--${status}`}>
                <div className="report-condition-score">
                  {healthScore}%
                </div>
                <div>
                  <div className="report-condition-label">
                    {status === 'healthy' ? 'Healthy Operation' : status === 'warning' ? 'Warning – Attention Required' : 'Critical – Immediate Inspection'}
                  </div>
                  <div className="report-condition-desc">
                    Health score calculated from current ({readings.current.toFixed(2)}A),
                    temperature ({readings.temperature.toFixed(1)}°C) and
                    vibration ({readings.vibrationEvents} events) against configured thresholds.
                    {isDemoMode && ' (Demo data – connect hardware for real readings.)'}
                  </div>
                </div>
              </div>
            </div>

            {/* Sensor Readings */}
            <div className="report-section">
              <h3 className="report-section-title">3. Sensor Readings Summary</h3>
              <div className="report-sensor-grid">
                {[
                  { label: 'Avg Motor Current', value: `${summaryStats.avgCurrent} A`, sensor: 'ACS712', color: 'var(--electric-blue)', icon: <Zap size={14} /> },
                  { label: 'Avg Temperature', value: `${summaryStats.avgTemp} °C`, sensor: 'DHT11', color: 'var(--orange)', icon: <Thermometer size={14} /> },
                  { label: 'Avg Humidity', value: `${summaryStats.avgHumidity} %RH`, sensor: 'DHT11', color: 'var(--cyan)', icon: <Droplets size={14} /> },
                  { label: 'Total Vib. Events', value: summaryStats.totalVibEvents, sensor: 'SW-420', color: 'var(--orange)', icon: <Activity size={14} /> },
                  { label: 'Avg Health Score', value: `${summaryStats.avgHealth}%`, sensor: 'Calculated', color: 'var(--green)', icon: <CheckCircle size={14} /> },
                  { label: 'Avg Uptime', value: `${summaryStats.avgUptime}%`, sensor: 'System', color: 'var(--green)', icon: <Cpu size={14} /> },
                ].map(item => (
                  <div key={item.label} className="report-sensor-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: item.color, marginBottom: '0.3rem' }}>
                      {item.icon}
                      <span style={{ fontSize: '0.68rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.sensor}</span>
                    </div>
                    <div className="report-sensor-value">{item.value}</div>
                    <div className="report-sensor-label">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Chart */}
            <div className="report-section">
              <h3 className="report-section-title">4. Motor Current Trend</h3>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="rCGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
                  <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 9 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 9 }} domain={[0, 6]} width={28} />
                  <Tooltip />
                  <Area type="monotone" dataKey="avgCurrent" stroke="#3B82F6" fill="url(#rCGrad)" strokeWidth={2} dot={{ r: 3 }} name="Avg Current (A)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Temperature Chart */}
            <div className="report-section">
              <h3 className="report-section-title">5. Temperature Trend</h3>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={history}>
                  <defs>
                    <linearGradient id="rTGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E2D45" />
                  <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 9 }} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 9 }} domain={[20, 60]} width={28} />
                  <Tooltip />
                  <Area type="monotone" dataKey="avgTemp" stroke="#F59E0B" fill="url(#rTGrad)" strokeWidth={2} dot={{ r: 3 }} name="Avg Temp (°C)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Alerts */}
            <div className="report-section">
              <h3 className="report-section-title">6. Alert Summary</h3>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Alert</th>
                      <th>Severity</th>
                      <th>Sensor</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportAlerts.map(a => (
                      <tr key={a.id}>
                        <td>{a.title}</td>
                        <td><span className={`badge badge-${a.severity === 'critical' ? 'red' : a.severity === 'warning' ? 'orange' : 'blue'}`}>{a.severity}</span></td>
                        <td style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{a.sensor}</td>
                        <td className="mono" style={{ fontSize: '0.68rem' }}>{format(new Date(a.timestamp), 'dd MMM HH:mm')}</td>
                        <td><span className={`badge badge-${a.status === 'resolved' ? 'green' : a.status === 'acknowledged' ? 'blue' : 'orange'}`}>{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Maintenance History */}
            <div className="report-section">
              <h3 className="report-section-title">7. Maintenance History</h3>
              {reportMaintenance.length === 0 ? (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>No completed maintenance records.</p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Task</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Technician</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportMaintenance.map(m => (
                        <tr key={m.id}>
                          <td>{m.title}</td>
                          <td style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{m.type}</td>
                          <td className="mono" style={{ fontSize: '0.68rem' }}>{m.completedDate || m.scheduledDate}</td>
                          <td style={{ fontSize: '0.78rem' }}>{m.technician}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer */}
            <hr className="divider" />
            <div className="report-footer">
              <span>MachineIQ – ECE Engineering Project</span>
              <span>Generated: {format(new Date(), 'dd MMMM yyyy HH:mm')}</span>
              <span className="badge badge-orange">Demo Data</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
