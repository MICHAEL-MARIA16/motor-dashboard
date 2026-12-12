import React, { useState } from 'react'
import {
  Bell, AlertTriangle, CheckCircle, Info, XCircle,
  Filter, Clock, Cpu, Eye, Check, X
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { format } from 'date-fns'
import './Alerts.css'

const FILTERS = ['All', 'Active', 'Critical', 'Warning', 'Resolved']

const SEVERITY_CONFIG = {
  critical: { color: 'var(--red)', bg: 'var(--red-bg)', badge: 'badge-red', icon: <XCircle size={16} /> },
  warning: { color: 'var(--orange)', bg: 'var(--orange-bg)', badge: 'badge-orange', icon: <AlertTriangle size={16} /> },
  info: { color: 'var(--blue-info)', bg: 'var(--blue-info-bg)', badge: 'badge-blue', icon: <Info size={16} /> },
}

export default function Alerts() {
  const { alerts, acknowledgeAlert, resolveAlert, addAlert, isDemoMode } = useApp()
  const [activeFilter, setActiveFilter] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)

  const filtered = alerts.filter(a => {
    if (activeFilter === 'All') return true
    if (activeFilter === 'Active') return a.status === 'active'
    if (activeFilter === 'Critical') return a.severity === 'critical'
    if (activeFilter === 'Warning') return a.severity === 'warning'
    if (activeFilter === 'Resolved') return a.status === 'resolved'
    return true
  })

  const counts = {
    all: alerts.length,
    active: alerts.filter(a => a.status === 'active').length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    warning: alerts.filter(a => a.severity === 'warning').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  }

  return (
    <div className="page alerts-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">Alert &amp; Notification Centre</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO</span>}
          </div>
          <p className="page-subtitle">Machine condition alerts, sensor notifications and system events</p>
        </div>
      </div>

      {/* Stats */}
      <div className="alerts-stats">
        <div className="card alerts-stat">
          <div className="alerts-stat-num" style={{ color: 'var(--red)' }}>{counts.critical}</div>
          <div className="alerts-stat-label">Critical</div>
        </div>
        <div className="card alerts-stat">
          <div className="alerts-stat-num" style={{ color: 'var(--orange)' }}>{counts.warning}</div>
          <div className="alerts-stat-label">Warning</div>
        </div>
        <div className="card alerts-stat">
          <div className="alerts-stat-num" style={{ color: 'var(--electric-blue)' }}>{counts.active}</div>
          <div className="alerts-stat-label">Active</div>
        </div>
        <div className="card alerts-stat">
          <div className="alerts-stat-num" style={{ color: 'var(--green)' }}>{counts.resolved}</div>
          <div className="alerts-stat-label">Resolved</div>
        </div>
      </div>

      {/* Filters */}
      <div className="alerts-filters">
        <div className="time-range-selector">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`time-range-btn ${activeFilter === f ? 'active' : ''}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
              {f === 'All' && <span className="filter-count">{counts.all}</span>}
              {f === 'Active' && <span className="filter-count">{counts.active}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Alert List */}
      <div className="alerts-list">
        {filtered.length === 0 ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <CheckCircle size={32} style={{ color: 'var(--green)', marginBottom: '0.75rem' }} />
            <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>No alerts found</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              No alerts match the current filter.
            </div>
          </div>
        ) : (
          filtered.map(alert => {
            const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.info
            const isResolved = alert.status === 'resolved'

            return (
              <div
                key={alert.id}
                className={`card alert-card ${isResolved ? 'alert-card--resolved' : ''}`}
                style={{ borderLeftColor: cfg.color, opacity: isResolved ? 0.7 : 1 }}
              >
                <div className="alert-card-header">
                  <div className="alert-card-icon" style={{ color: cfg.color, background: cfg.bg }}>
                    {cfg.icon}
                  </div>
                  <div className="alert-card-main">
                    <div className="alert-card-title-row">
                      <h3 className="alert-card-title">{alert.title}</h3>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <span className={`badge ${cfg.badge}`}>{alert.severity}</span>
                        <span className={`badge ${alert.status === 'resolved' ? 'badge-green' : alert.status === 'acknowledged' ? 'badge-blue' : 'badge-orange'}`}>
                          {alert.status}
                        </span>
                      </div>
                    </div>
                    <p className="alert-card-desc">{alert.description}</p>
                    <div className="alert-card-meta">
                      <span><Cpu size={11} /> {alert.machineName} · {alert.machine}</span>
                      <span><Bell size={11} /> {alert.sensor}</span>
                      <span><Clock size={11} /> {format(new Date(alert.timestamp), 'dd MMM yyyy HH:mm')}</span>
                    </div>
                    <div className="alert-card-action">
                      <span className="alert-action-label">Recommended Action:</span>
                      <span className="alert-action-text">{alert.action}</span>
                    </div>
                  </div>
                </div>

                {!isResolved && (
                  <div className="alert-card-actions">
                    {alert.status === 'active' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => acknowledgeAlert(alert.id)}>
                        <Eye size={12} />Acknowledge
                      </button>
                    )}
                    <button className="btn btn-success btn-sm" onClick={() => resolveAlert(alert.id)}>
                      <Check size={12} />Mark Resolved
                    </button>
                  </div>
                )}

                {isResolved && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.72rem', color: 'var(--green)' }}>
                    <CheckCircle size={12} /> Resolved
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
