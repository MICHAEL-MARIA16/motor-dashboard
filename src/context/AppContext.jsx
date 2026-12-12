import React, { createContext, useContext, useState, useEffect, useRef } from 'react'
import {
  MACHINES,
  DEFAULT_THRESHOLDS,
  DEMO_ALERTS,
  DEMO_MAINTENANCE,
  getLatestReadings,
  calculateHealthScore,
  generateCurrentSeries,
  generateTemperatureSeries,
  generateHumiditySeries,
  generateVibrationSeries,
} from '../data/demoData'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [currentMachine, setCurrentMachine] = useState(MACHINES[0])
  const [machines, setMachines] = useState(MACHINES)
  const [isDemoMode, setIsDemoMode] = useState(true)
  const [isConnected, setIsConnected] = useState(false)
  const [isMonitoring, setIsMonitoring] = useState(true)
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [alerts, setAlerts] = useState(DEMO_ALERTS)
  const [maintenance, setMaintenance] = useState(DEMO_MAINTENANCE)
  const [settings, setSettings] = useState({
    dataRefreshInterval: 5000,
    chartTimeRange: '5m',
    theme: 'dark',
    notifications: true,
    username: 'Lab Engineer',
    email: 'engineer@lab.local',
  })

  // Live readings
  const [readings, setReadings] = useState(() => getLatestReadings())
  const [healthScore, setHealthScore] = useState(85)
  const [lastUpdated, setLastUpdated] = useState(Date.now())

  // Time-series data
  const [currentSeries, setCurrentSeries] = useState(() => generateCurrentSeries(60))
  const [tempSeries, setTempSeries] = useState(() => generateTemperatureSeries(60))
  const [humiditySeries, setHumiditySeries] = useState(() => generateHumiditySeries(60))
  const [vibrationSeries, setVibrationSeries] = useState(() => generateVibrationSeries(60))

  const intervalRef = useRef(null)

  useEffect(() => {
    if (!isMonitoring || !isDemoMode) return

    intervalRef.current = setInterval(() => {
      const now = Date.now()
      const newReadings = getLatestReadings(now)
      const score = calculateHealthScore(newReadings, thresholds)

      setReadings(newReadings)
      setHealthScore(score)
      setLastUpdated(now)

      setCurrentSeries(prev => {
        const next = [...prev.slice(1), {
          time: now,
          value: newReadings.current,
          label: new Date(now).toLocaleTimeString(),
        }]
        return next
      })

      setTempSeries(prev => {
        const next = [...prev.slice(1), {
          time: now,
          value: newReadings.temperature,
          label: new Date(now).toLocaleTimeString(),
        }]
        return next
      })

      setHumiditySeries(prev => {
        const next = [...prev.slice(1), {
          time: now,
          value: newReadings.humidity,
          label: new Date(now).toLocaleTimeString(),
        }]
        return next
      })

      setVibrationSeries(prev => {
        const next = [...prev.slice(1), {
          time: now,
          value: newReadings.vibrationDetected ? 1 : 0,
          label: new Date(now).toLocaleTimeString(),
        }]
        return next
      })
    }, settings.dataRefreshInterval)

    return () => clearInterval(intervalRef.current)
  }, [isMonitoring, isDemoMode, settings.dataRefreshInterval, thresholds])

  function acknowledgeAlert(id) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'acknowledged' } : a))
  }

  function resolveAlert(id) {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' } : a))
  }

  function addAlert(alert) {
    setAlerts(prev => [{ ...alert, id: `A${Date.now()}` }, ...prev])
  }

  function addMaintenance(task) {
    setMaintenance(prev => [{ ...task, id: `MT${Date.now()}` }, ...prev])
  }

  function updateMaintenance(id, updates) {
    setMaintenance(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
  }

  function deleteMaintenance(id) {
    setMaintenance(prev => prev.filter(m => m.id !== id))
  }

  function updateMachine(id, updates) {
    setMachines(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
    if (currentMachine.id === id) {
      setCurrentMachine(prev => ({ ...prev, ...updates }))
    }
  }

  const activeAlerts = alerts.filter(a => a.status === 'active').length
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length

  const value = {
    // State
    currentMachine, setCurrentMachine,
    machines, setMachines,
    isDemoMode, setIsDemoMode,
    isConnected, setIsConnected,
    isMonitoring, setIsMonitoring,
    thresholds, setThresholds,
    sidebarCollapsed, setSidebarCollapsed,
    alerts, activeAlerts, criticalAlerts,
    maintenance,
    settings, setSettings,

    // Live data
    readings, healthScore, lastUpdated,
    currentSeries, tempSeries, humiditySeries, vibrationSeries,

    // Actions
    acknowledgeAlert, resolveAlert, addAlert,
    addMaintenance, updateMaintenance, deleteMaintenance,
    updateMachine,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
