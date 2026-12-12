import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Settings, User, ChevronDown, Wifi, WifiOff, Menu, AlertTriangle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { format } from 'date-fns'
import './Navbar.css'

export default function Navbar({ onMobileMenuToggle }) {
  const {
    currentMachine, machines, setCurrentMachine,
    isDemoMode, isConnected, lastUpdated,
    activeAlerts, criticalAlerts, settings,
  } = useApp()
  const [machineDropdown, setMachineDropdown] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="navbar">
      {/* Left: Mobile menu + machine selector */}
      <div className="navbar-left">
        <button className="navbar-mobile-menu hide-desktop" onClick={onMobileMenuToggle}>
          <Menu size={18} />
        </button>

        <div className="navbar-machine-selector" onClick={() => setMachineDropdown(d => !d)}>
          <div className="navbar-machine-info">
            <span className="navbar-machine-name">{currentMachine.name}</span>
            <span className="navbar-machine-id">{currentMachine.id}</span>
          </div>
          <ChevronDown size={14} className={`navbar-machine-chevron ${machineDropdown ? 'open' : ''}`} />

          {machineDropdown && (
            <div className="navbar-dropdown">
              {machines.map(m => (
                <button
                  key={m.id}
                  className={`navbar-dropdown-item ${m.id === currentMachine.id ? 'active' : ''}`}
                  onClick={() => { setCurrentMachine(m); setMachineDropdown(false) }}
                >
                  <div className="navbar-dropdown-name">{m.name}</div>
                  <div className="navbar-dropdown-id">{m.id} · {m.category}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Status + icons */}
      <div className="navbar-right">
        {isDemoMode && (
          <div className="demo-banner hide-mobile">
            <span>DEMO MODE</span>
          </div>
        )}

        <div className={`navbar-connection ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span className="hide-mobile">{isConnected ? 'Connected' : 'Demo Mode'}</span>
        </div>

        <div className="navbar-timestamp hide-mobile">
          {format(new Date(lastUpdated), 'HH:mm:ss')}
        </div>

        <button
          className="navbar-icon-btn"
          onClick={() => navigate('/alerts')}
          title="Alerts"
        >
          <Bell size={16} />
          {activeAlerts > 0 && (
            <span className={`navbar-notification-dot ${criticalAlerts > 0 ? 'critical' : ''}`}>
              {activeAlerts}
            </span>
          )}
        </button>

        <button className="navbar-icon-btn" onClick={() => navigate('/settings')} title="Settings">
          <Settings size={16} />
        </button>

        <button className="navbar-user-btn" onClick={() => navigate('/settings')}>
          <div className="navbar-user-avatar">
            <User size={14} />
          </div>
          <span className="navbar-user-name hide-mobile">{settings.username}</span>
        </button>
      </div>
    </header>
  )
}
