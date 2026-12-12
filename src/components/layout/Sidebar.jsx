import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Activity, Brain, Info, Box, BarChart2,
  Bell, Wrench, FileText, Settings, ChevronLeft, ChevronRight, Zap
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import './Sidebar.css'

const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard, exact: true },
  { path: '/live', label: 'Live Monitoring', icon: Activity },
  { path: '/ai', label: 'AI Analysis', icon: Brain },
  { path: '/machine', label: 'Machine Details', icon: Info },
  { path: '/3d', label: '3D Machine View', icon: Box },
  { path: '/analytics', label: 'Analytics', icon: BarChart2 },
  { path: '/alerts', label: 'Alerts', icon: Bell },
  { path: '/maintenance', label: 'Maintenance', icon: Wrench },
  { path: '/reports', label: 'Reports', icon: FileText },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, activeAlerts, criticalAlerts } = useApp()
  const location = useLocation()

  return (
    <aside className={`sidebar ${sidebarCollapsed ? 'sidebar--collapsed' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Zap size={18} strokeWidth={2.5} />
        </div>
        {!sidebarCollapsed && (
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">MachineIQ</span>
            <span className="sidebar-logo-tagline">Industrial Monitor</span>
          </div>
        )}
        <button
          className="sidebar-collapse-btn"
          onClick={() => setSidebarCollapsed(c => !c)}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ path, label, icon: Icon, exact }) => {
          const isActive = exact ? location.pathname === path : location.pathname === path
          const showBadge = path === '/alerts' && activeAlerts > 0
          return (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item--active' : ''}`}
              end={exact}
              title={sidebarCollapsed ? label : undefined}
            >
              <span className="sidebar-item-icon">
                <Icon size={18} />
              </span>
              {!sidebarCollapsed && (
                <span className="sidebar-item-label">{label}</span>
              )}
              {showBadge && (
                <span className={`sidebar-badge ${criticalAlerts > 0 ? 'sidebar-badge--critical' : ''}`}>
                  {activeAlerts}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      {!sidebarCollapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-footer-version">
            MachineIQ v1.0 · ECE Project
          </div>
        </div>
      )}
    </aside>
  )
}
