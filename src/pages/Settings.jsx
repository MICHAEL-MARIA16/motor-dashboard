import React, { useState } from 'react'
import {
  Settings as SettingsIcon, Cpu, Bell, Wifi, User,
  Sliders, Database, Palette, Save, AlertTriangle,
  Info, CheckCircle, RefreshCw, Radio
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import './Settings.css'

const NAV = [
  { key: 'thresholds', label: 'Alert Thresholds', icon: Sliders },
  { key: 'communication', label: 'Communication', icon: Wifi },
  { key: 'sensors', label: 'Sensor Config', icon: Cpu },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'display', label: 'Display', icon: Palette },
  { key: 'profile', label: 'User Profile', icon: User },
]

export default function Settings() {
  const {
    thresholds, setThresholds,
    settings, setSettings,
    isDemoMode, setIsDemoMode,
    currentMachine,
  } = useApp()

  const [activeSection, setActiveSection] = useState('thresholds')
  const [saved, setSaved] = useState(false)
  const [localSettings, setLocalSettings] = useState({ ...settings })
  const [localThresholds, setLocalThresholds] = useState({ ...thresholds })

  function handleSave() {
    setThresholds(localThresholds)
    setSettings(localSettings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleThresholdChange(sensor, level, val) {
    const num = parseFloat(val)
    if (!isNaN(num)) {
      setLocalThresholds(t => ({
        ...t,
        [sensor]: { ...t[sensor], [level]: num }
      }))
    }
  }

  return (
    <div className="page settings-page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">Settings</h1>
          </div>
          <p className="page-subtitle">System configuration, thresholds, communication and preferences</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          {saved ? <><CheckCircle size={14} />Saved!</> : <><Save size={14} />Save Settings</>}
        </button>
      </div>

      <div className="settings-layout">
        {/* Sidebar Nav */}
        <nav className="settings-nav">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              className={`settings-nav-item ${activeSection === key ? 'active' : ''}`}
              onClick={() => setActiveSection(key)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="settings-content">
          {/* THRESHOLDS */}
          {activeSection === 'thresholds' && (
            <div>
              <div className="settings-section-header">
                <h2 className="settings-section-title">Alert Threshold Configuration</h2>
                <p className="settings-section-desc">
                  Set warning and critical thresholds for each sensor parameter.
                  These are user-configured limits and are independent of hardware sensor specifications.
                </p>
              </div>

              <div className="ai-disclaimer" style={{ marginBottom: '1rem' }}>
                <Info size={13} />
                <span>
                  Thresholds shown here are user-configured operating limits, not hardware specifications.
                  Refer to the sensor datasheets for absolute measurement ranges.
                </span>
              </div>

              {/* Motor Current */}
              <div className="card settings-threshold-card">
                <div className="settings-threshold-header">
                  <div>
                    <div className="settings-threshold-name">Motor Current</div>
                    <div className="settings-threshold-sensor">ACS712 · Range: ±5A DC</div>
                  </div>
                  <span className="badge badge-blue">ACS712</span>
                </div>
                <div className="settings-threshold-inputs">
                  <div>
                    <label className="label">Warning Threshold (A)</label>
                    <input type="number" step="0.1" className="input"
                      value={localThresholds.current.warning}
                      onChange={e => handleThresholdChange('current', 'warning', e.target.value)} />
                    <div className="threshold-hint">Alert when current exceeds this value</div>
                  </div>
                  <div>
                    <label className="label">Critical Threshold (A)</label>
                    <input type="number" step="0.1" className="input"
                      value={localThresholds.current.critical}
                      onChange={e => handleThresholdChange('current', 'critical', e.target.value)} />
                    <div className="threshold-hint">Critical alert – immediate action required</div>
                  </div>
                </div>
              </div>

              {/* Temperature */}
              <div className="card settings-threshold-card">
                <div className="settings-threshold-header">
                  <div>
                    <div className="settings-threshold-name">Temperature</div>
                    <div className="settings-threshold-sensor">DHT11 · Range: 0–50°C (accuracy ±2°C)</div>
                  </div>
                  <span className="badge badge-orange">DHT11</span>
                </div>
                <div className="settings-threshold-inputs">
                  <div>
                    <label className="label">Warning Threshold (°C)</label>
                    <input type="number" step="1" className="input"
                      value={localThresholds.temperature.warning}
                      onChange={e => handleThresholdChange('temperature', 'warning', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Critical Threshold (°C)</label>
                    <input type="number" step="1" className="input"
                      value={localThresholds.temperature.critical}
                      onChange={e => handleThresholdChange('temperature', 'critical', e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Humidity */}
              <div className="card settings-threshold-card">
                <div className="settings-threshold-header">
                  <div>
                    <div className="settings-threshold-name">Humidity</div>
                    <div className="settings-threshold-sensor">DHT11 · Range: 20–90%RH (accuracy ±5%)</div>
                  </div>
                  <span className="badge badge-cyan">DHT11</span>
                </div>
                <div className="settings-threshold-inputs">
                  <div>
                    <label className="label">Warning Threshold (%RH)</label>
                    <input type="number" step="1" className="input"
                      value={localThresholds.humidity.warning}
                      onChange={e => handleThresholdChange('humidity', 'warning', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Critical Threshold (%RH)</label>
                    <input type="number" step="1" className="input"
                      value={localThresholds.humidity.critical}
                      onChange={e => handleThresholdChange('humidity', 'critical', e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Vibration Events */}
              <div className="card settings-threshold-card">
                <div className="settings-threshold-header">
                  <div>
                    <div className="settings-threshold-name">Vibration Event Count</div>
                    <div className="settings-threshold-sensor">SW-420 · Event detection only (no amplitude)</div>
                  </div>
                  <span className="badge badge-orange">SW-420</span>
                </div>
                <div className="settings-threshold-inputs">
                  <div>
                    <label className="label">Warning Count (events/window)</label>
                    <input type="number" step="1" className="input"
                      value={localThresholds.vibrationEvents.warning}
                      onChange={e => handleThresholdChange('vibrationEvents', 'warning', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Critical Count (events/window)</label>
                    <input type="number" step="1" className="input"
                      value={localThresholds.vibrationEvents.critical}
                      onChange={e => handleThresholdChange('vibrationEvents', 'critical', e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* COMMUNICATION */}
          {activeSection === 'communication' && (
            <div>
              <div className="settings-section-header">
                <h2 className="settings-section-title">Communication Settings</h2>
                <p className="settings-section-desc">Configure data source and connection parameters.</p>
              </div>

              <div className="card settings-threshold-card" style={{ marginBottom: '0.85rem' }}>
                <div className="settings-threshold-name" style={{ marginBottom: '0.75rem' }}>Data Source</div>
                <div className="form-group">
                  <label className="label">Active Data Source</label>
                  <div className="settings-radio-group">
                    <label className="settings-radio-item">
                      <input type="radio" name="dataSource" value="demo" defaultChecked={isDemoMode}
                        onChange={() => setIsDemoMode(true)} style={{ accentColor: 'var(--cyan)' }} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '0.82rem' }}>Demo Mode</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Simulated sensor data for testing</div>
                      </div>
                    </label>
                    <label className="settings-radio-item">
                      <input type="radio" name="dataSource" value="live" defaultChecked={!isDemoMode}
                        onChange={() => setIsDemoMode(false)} style={{ accentColor: 'var(--cyan)' }} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '0.82rem' }}>Live Hardware</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>ESP32 via API / Serial</div>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="label">API Endpoint (for Live Mode)</label>
                  <input className="input" placeholder="http://192.168.1.x:5000/api/data" disabled={isDemoMode} />
                  <div className="threshold-hint">Python data service endpoint on the local network</div>
                </div>

                <div className="form-group">
                  <label className="label">Data Refresh Interval (ms)</label>
                  <select className="select" value={localSettings.dataRefreshInterval}
                    onChange={e => setLocalSettings(s => ({ ...s, dataRefreshInterval: parseInt(e.target.value) }))}>
                    <option value={2000}>2 seconds</option>
                    <option value={5000}>5 seconds</option>
                    <option value={10000}>10 seconds</option>
                    <option value={30000}>30 seconds</option>
                  </select>
                </div>
              </div>

              <div className="card">
                <div className="settings-threshold-name" style={{ marginBottom: '0.75rem' }}>Wi-Fi Status</div>
                <div className="settings-wifi-status">
                  <div className="settings-wifi-icon">
                    <Wifi size={20} style={{ color: 'var(--text-muted)' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.2rem' }}>Not connected to ESP32</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Connect the ESP32 to the same Wi-Fi network and configure the API endpoint above.
                    </div>
                  </div>
                  <span className="badge badge-orange">Offline</span>
                </div>
              </div>
            </div>
          )}

          {/* SENSORS */}
          {activeSection === 'sensors' && (
            <div>
              <div className="settings-section-header">
                <h2 className="settings-section-title">Sensor Configuration</h2>
                <p className="settings-section-desc">Current sensor setup for {currentMachine.name}.</p>
              </div>
              {currentMachine.sensors.map(s => (
                <div key={s.id} className="card settings-threshold-card">
                  <div className="settings-threshold-header">
                    <div>
                      <div className="settings-threshold-name">{s.name}</div>
                      <div className="settings-threshold-sensor">{s.model} · Output: {s.unit}</div>
                    </div>
                    <span className="badge badge-orange">Demo</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {s.type === 'vibration' && 'The SW-420 is a vibration event sensor. It outputs a digital HIGH when vibration exceeds the trigger threshold. It does not measure vibration amplitude or three-axis acceleration.'}
                    {s.type === 'current' && 'The ACS712 uses a Hall-effect principle to measure current. The 5A version outputs approximately 185 mV/A around a 2.5V midpoint reference.'}
                    {s.type === 'temperature' && 'The DHT11 measures ambient temperature (0–50°C) and relative humidity (20–90%RH) using a calibrated digital output. It measures environmental conditions near the machine, not motor winding temperature directly.'}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <div>
              <div className="settings-section-header">
                <h2 className="settings-section-title">Notification Preferences</h2>
              </div>
              <div className="card">
                {[
                  { key: 'notifications', label: 'Enable Notifications', desc: 'Show in-app alert notifications' },
                  { key: 'criticalAlerts', label: 'Critical Alert Sound', desc: 'Play audio on critical alerts' },
                  { key: 'emailAlerts', label: 'Email Alerts', desc: 'Send email notifications (requires backend)' },
                ].map(item => (
                  <div key={item.key} className="settings-toggle-row">
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 500 }}>{item.label}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                    </div>
                    <label className="settings-toggle">
                      <input type="checkbox" defaultChecked={item.key === 'notifications'}
                        style={{ accentColor: 'var(--cyan)' }} />
                      <span className="settings-toggle-slider" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DISPLAY */}
          {activeSection === 'display' && (
            <div>
              <div className="settings-section-header">
                <h2 className="settings-section-title">Display Preferences</h2>
              </div>
              <div className="card">
                <div className="form-group">
                  <label className="label">Chart Time Window (default)</label>
                  <select className="select" value={localSettings.chartTimeRange}
                    onChange={e => setLocalSettings(s => ({ ...s, chartTimeRange: e.target.value }))}>
                    <option value="5m">5 minutes</option>
                    <option value="30m">30 minutes</option>
                    <option value="1h">1 hour</option>
                    <option value="24h">24 hours</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="label">Theme</label>
                  <select className="select" value={localSettings.theme}
                    onChange={e => setLocalSettings(s => ({ ...s, theme: e.target.value }))}>
                    <option value="dark">Dark (Industrial)</option>
                  </select>
                  <div className="threshold-hint">Additional themes will be available in future versions.</div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {activeSection === 'profile' && (
            <div>
              <div className="settings-section-header">
                <h2 className="settings-section-title">User Profile</h2>
              </div>
              <div className="card">
                <div className="form-group">
                  <label className="label">Name</label>
                  <input className="input" value={localSettings.username}
                    onChange={e => setLocalSettings(s => ({ ...s, username: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Email</label>
                  <input className="input" type="email" value={localSettings.email}
                    onChange={e => setLocalSettings(s => ({ ...s, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Role</label>
                  <select className="select">
                    <option>Lab Engineer</option>
                    <option>Maintenance Technician</option>
                    <option>Factory Manager</option>
                    <option>Administrator</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={handleSave}>
              {saved ? <><CheckCircle size={14} />Saved!</> : <><Save size={14} />Save Changes</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
