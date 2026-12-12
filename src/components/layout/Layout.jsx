import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import './Layout.css'

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="layout">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="layout-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <Sidebar mobileOpen={mobileOpen} />

      <div className="layout-main">
        <Navbar onMobileMenuToggle={() => setMobileOpen(o => !o)} />
        <main className="layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
