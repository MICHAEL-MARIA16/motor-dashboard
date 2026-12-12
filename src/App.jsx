import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Layout from './components/layout/Layout'
import Overview from './pages/Overview'
import LiveMonitoring from './pages/LiveMonitoring'
import AIAnalysis from './pages/AIAnalysis'
import MachineDetails from './pages/MachineDetails'
import Machine3DView from './pages/Machine3DView'
import Analytics from './pages/Analytics'
import Alerts from './pages/Alerts'
import MaintenancePlanner from './pages/MaintenancePlanner'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Overview />} />
          <Route path="live" element={<LiveMonitoring />} />
          <Route path="ai" element={<AIAnalysis />} />
          <Route path="machine" element={<MachineDetails />} />
          <Route path="3d" element={<Machine3DView />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="maintenance" element={<MaintenancePlanner />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  )
}
