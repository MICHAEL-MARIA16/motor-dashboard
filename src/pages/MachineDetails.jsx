import React, { useState } from 'react'
import {
  Info, Edit, Save, X, Plus, Cpu, Zap, Calendar,
  MapPin, Tag, Settings, CheckCircle, AlertTriangle
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { MACHINES } from '../data/demoData'
import './MachineDetails.css'

function InfoRow({ label, value, mono = false }) {
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className={`info-value ${mono ? 'mono' : ''}`}>{value}</span>
    </div>
  )
}

export default function MachineDetails() {
  const { currentMachine, updateMachine, isDemoMode } = useApp()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ ...currentMachine })

  function handleSave() {
    updateMachine(currentMachine.id, form)
    setEditing(false)
  }

  function handleCancel() {
    setForm({ ...currentMachine })
    setEditing(false)
  }

  const statusColors = {
    running: 'green',
    stopped: 'red',
    monitoring: 'blue',
    'sensor-disconnected': 'orange',
  }

  return (
    <div className="page machine-page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">Machine Details</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO</span>}
          </div>
          <p className="page-subtitle">Machine configuration, sensor setup and system information</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {editing ? (
            <>
              <button className="btn btn-secondary" onClick={handleCancel}><X size={14} />Cancel</button>
              <button className="btn btn-primary" onClick={handleSave}><Save size={14} />Save</button>
            </>
          ) : (
            <button className="btn btn-secondary" onClick={() => setEditing(true)}><Edit size={14} />Edit</button>
          )}
        </div>
      </div>

      <div className="machine-layout">
        {/* Main Info */}
        <div className="machine-left">
          <div className="card" style={{ marginBottom: '0.85rem' }}>
            <div className="card-title">Machine Information</div>
            {editing ? (
              <div>
                <div className="form-group">
                  <label className="label">Machine Name</label>
                  <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Category</label>
                  <input className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Rated Voltage</label>
                  <input className="input" value={form.voltage} onChange={e => setForm(f => ({ ...f, voltage: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Rated Current</label>
                  <input className="input" value={form.ratedCurrent} onChange={e => setForm(f => ({ ...f, ratedCurrent: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Location</label>
                  <input className="input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="label">Description</label>
                  <textarea className="textarea" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
              </div>
            ) : (
              <div>
                <InfoRow label="Machine Name" value={currentMachine.name} />
                <InfoRow label="Machine ID" value={currentMachine.id} mono />
                <InfoRow label="Category" value={currentMachine.category} />
                <InfoRow label="Rated Voltage" value={currentMachine.voltage} />
                <InfoRow label="Rated Current" value={currentMachine.ratedCurrent} />
                <InfoRow label="Location" value={currentMachine.location} />
                <InfoRow label="Installation Date" value={currentMachine.installDate} />
                <div className="info-row">
                  <span className="info-label">Operating Status</span>
                  <span className={`badge badge-${statusColors[currentMachine.status] || 'gray'}`}>
                    {currentMachine.status}
                  </span>
                </div>
                <div className="info-row" style={{ alignItems: 'flex-start' }}>
                  <span className="info-label">Description</span>
                  <span className="info-value" style={{ fontSize: '0.78rem', lineHeight: 1.6 }}>{currentMachine.description}</span>
                </div>
              </div>
            )}
          </div>

          {/* Controller */}
          <div className="card">
            <div className="card-title">Controller Information</div>
            <div className="controller-card">
              <div className="controller-icon">
                <Cpu size={24} style={{ color: 'var(--cyan)' }} />
              </div>
              <div>
                <div className="controller-name">{currentMachine.controller}</div>
                <div className="controller-detail">Firmware: {currentMachine.firmware}</div>
                <div className="controller-detail">Communication: Wi-Fi 802.11 b/g/n &amp; USB Serial</div>
                <div className="controller-detail">MCU: Xtensa LX6 dual-core 240MHz</div>
                <div className="controller-detail">Flash: 4MB · RAM: 520KB SRAM</div>
              </div>
            </div>
            <div className="ai-disclaimer" style={{ marginTop: '0.75rem' }}>
              <Info size={13} />
              <span>The ESP32 hardware is not currently connected to this dashboard. Data shown is simulated demo data.</span>
            </div>
          </div>
        </div>

        {/* Sensors */}
        <div className="machine-right">
          <div className="card" style={{ marginBottom: '0.85rem' }}>
            <div className="section-header">
              <span className="card-title" style={{ marginBottom: 0 }}>Sensor Configuration</span>
            </div>
            <div className="sensor-list">
              {currentMachine.sensors.map(sensor => (
                <div key={sensor.id} className="sensor-detail-card">
                  <div className="sensor-detail-header">
                    <div className="sensor-detail-icon">
                      {sensor.type === 'vibration' && <Activity size={16} style={{ color: 'var(--orange)' }} />}
                      {sensor.type === 'current' && <Zap size={16} style={{ color: 'var(--electric-blue)' }} />}
                      {sensor.type === 'temperature' && <Thermometer size={16} style={{ color: 'var(--cyan)' }} />}
                    </div>
                    <div>
                      <div className="sensor-detail-name">{sensor.name}</div>
                      <div className="sensor-detail-model">{sensor.model}</div>
                    </div>
                    <span className={`badge ${sensor.status === 'connected' ? 'badge-green' : 'badge-red'}`} style={{ marginLeft: 'auto' }}>
                      {isDemoMode ? 'Demo' : sensor.status}
                    </span>
                  </div>
                  <div className="sensor-spec-row">
                    <span className="sensor-spec-key">Sensor ID</span>
                    <span className="sensor-spec-val mono">{sensor.id}</span>
                  </div>
                  <div className="sensor-spec-row">
                    <span className="sensor-spec-key">Output</span>
                    <span className="sensor-spec-val">{sensor.unit}</span>
                  </div>
                  {sensor.type === 'vibration' && (
                    <>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Type</span>
                        <span className="sensor-spec-val">Vibration event detection</span>
                      </div>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Note</span>
                        <span className="sensor-spec-val" style={{ color: 'var(--orange)', fontSize: '0.68rem' }}>
                          Detects events only. Does not measure 3-axis acceleration.
                        </span>
                      </div>
                    </>
                  )}
                  {sensor.type === 'current' && (
                    <>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Range</span>
                        <span className="sensor-spec-val">-5A to +5A</span>
                      </div>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Sensitivity</span>
                        <span className="sensor-spec-val">185 mV/A</span>
                      </div>
                    </>
                  )}
                  {sensor.type === 'temperature' && (
                    <>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Temp Range</span>
                        <span className="sensor-spec-val">0 – 50°C (±2°C)</span>
                      </div>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Humidity</span>
                        <span className="sensor-spec-val">20 – 90%RH (±5%)</span>
                      </div>
                      <div className="sensor-spec-row">
                        <span className="sensor-spec-key">Note</span>
                        <span className="sensor-spec-val" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                          Measures ambient environment near machine.
                        </span>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* System Hardware */}
          <div className="card">
            <div className="card-title">Additional Hardware</div>
            {[
              { name: '12V DC Motor', role: 'Demonstration machine under monitoring', spec: 'Target machine for the monitoring system' },
              { name: 'LM2596 Buck Converter', role: 'Regulated 5V power supply', spec: 'Input: 12V · Output: 5V / 3A' },
              { name: '16×2 LCD (I2C)', role: 'Local display for real-time readings', spec: 'I2C address 0x27 / 0x3F' },
              { name: 'Buzzer', role: 'Audible alert for abnormal conditions', spec: 'Active buzzer, 5V' },
            ].map(item => (
              <div key={item.name} className="hardware-item">
                <div className="hardware-name">{item.name}</div>
                <div className="hardware-role">{item.role}</div>
                <div className="hardware-spec">{item.spec}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Quick fix: import missing
function Activity({ size, style }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
}
function Thermometer({ size, style }) {
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
}
