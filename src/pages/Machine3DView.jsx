import React, { useRef, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import * as THREE from 'three'
import { AlertTriangle, Zap, Thermometer, Activity, Cpu, Info, RotateCcw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './Machine3DView.css'

// ===== 3D Motor Model =====
function MotorBody({ status }) {
  const bodyRef = useRef()
  const shaftRef = useRef()
  const color = status === 'running' ? '#1a4a6e' : '#3a3a3a'
  const rimColor = '#0f2d47'

  useFrame((state) => {
    if (shaftRef.current && status === 'running') {
      shaftRef.current.rotation.z += 0.04
    }
  })

  return (
    <group>
      {/* Main motor cylinder */}
      <mesh ref={bodyRef} position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[1.2, 1.2, 2.8, 32]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* End caps */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.2, 32]} />
        <meshStandardMaterial color={rimColor} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 0.2, 32]} />
        <meshStandardMaterial color={rimColor} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Terminal box */}
      <mesh position={[1.1, 0.4, 0]}>
        <boxGeometry args={[0.5, 0.6, 0.8]} />
        <meshStandardMaterial color="#1f3a52" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Cooling fins (simplified) */}
      {[-0.8, -0.4, 0, 0.4, 0.8].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[1.35, 1.35, 0.06, 32]} />
          <meshStandardMaterial color="#0d2238" metalness={0.9} roughness={0.1} />
        </mesh>
      ))}

      {/* Mounting feet */}
      {[[-1.0, -1.7, 0.6], [-1.0, -1.7, -0.6], [1.0, -1.7, 0.6], [1.0, -1.7, -0.6]].map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.6, 0.15, 0.4]} />
          <meshStandardMaterial color="#0a1e30" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* Output shaft */}
      <group ref={shaftRef}>
        <mesh position={[0, 2.1, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.8, 16]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.95} roughness={0.1} />
        </mesh>
        {/* Keyway indicator */}
        <mesh position={[0.14, 2.1, 0]}>
          <boxGeometry args={[0.08, 0.5, 0.06]} />
          <meshStandardMaterial color="#888" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </group>
  )
}

// Sensor marker
function SensorMarker({ position, color, label, onClick, active, pulsing }) {
  const meshRef = useRef()

  useFrame(({ clock }) => {
    if (meshRef.current && pulsing) {
      const scale = 1 + Math.sin(clock.elapsedTime * 3) * 0.2
      meshRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group position={position} onClick={onClick}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={active ? 0.8 : 0.3}
        />
      </mesh>
      {/* Stem */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.3, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Html distanceFactor={8} center>
        <div className="sensor-label-3d">{label}</div>
      </Html>
    </group>
  )
}

// ESP32 box
function ESP32Box() {
  return (
    <group position={[-1.8, -0.3, 0.8]} rotation={[0, 0.4, 0]}>
      <mesh>
        <boxGeometry args={[0.6, 0.9, 0.12]} />
        <meshStandardMaterial color="#1a3a1a" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* PCB indicator */}
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[0.5, 0.8, 0.02]} />
        <meshStandardMaterial color="#0d2d0d" />
      </mesh>
      {/* LED */}
      <mesh position={[0.2, 0.35, 0.09]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1} />
      </mesh>
    </group>
  )
}

// Floor grid
function FloorGrid() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, 0]}>
      <planeGeometry args={[12, 12]} />
      <meshStandardMaterial color="#0D1627" />
    </mesh>
  )
}

// Scene
function MotorScene({ selectedSensor, onSelectSensor, machineStatus, readings, thresholds }) {
  const vibAlert = readings.vibrationDetected
  const tempAlert = readings.temperature > thresholds.temperature.warning
  const currentAlert = readings.current > thresholds.current.warning

  const sensors = [
    {
      id: 'vibration', label: 'SW-420\nVibration', position: [1.25, 0.8, 0.6],
      color: vibAlert ? '#F59E0B' : '#22D3EE', pulsing: vibAlert,
    },
    {
      id: 'current', label: 'ACS712\nCurrent', position: [1.5, 0.3, 0],
      color: currentAlert ? '#EF4444' : '#3B82F6', pulsing: currentAlert,
    },
    {
      id: 'temperature', label: 'DHT11\nTemp/Hum', position: [-1.3, 0.6, 0.5],
      color: tempAlert ? '#F59E0B' : '#10B981', pulsing: tempAlert,
    },
    {
      id: 'esp32', label: 'ESP32\nController', position: [-1.5, -0.1, 1.2],
      color: '#22D3EE', pulsing: false,
    },
  ]

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
      <pointLight position={[-4, 4, -4]} intensity={0.5} color="#1a4a8a" />
      <pointLight position={[0, 3, 0]} intensity={0.3} color="#22D3EE" />

      <MotorBody status={machineStatus} />
      <ESP32Box />
      <FloorGrid />

      {sensors.map(s => (
        <SensorMarker
          key={s.id}
          position={s.position}
          color={s.color}
          label={s.label}
          onClick={() => onSelectSensor(s.id === selectedSensor ? null : s.id)}
          active={selectedSensor === s.id}
          pulsing={s.pulsing}
        />
      ))}

      <OrbitControls
        enablePan={false}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI * 0.75}
        minDistance={4}
        maxDistance={12}
        autoRotate={!selectedSensor}
        autoRotateSpeed={0.6}
      />
    </>
  )
}

// ===== SENSOR INFO PANELS =====
const SENSOR_INFO = {
  vibration: {
    name: 'SW-420 Vibration Sensor',
    color: 'var(--orange)',
    icon: <Activity size={16} />,
    specs: [
      { k: 'Model', v: 'SW-420' },
      { k: 'Type', v: 'Vibration event detection' },
      { k: 'Output', v: 'Digital HIGH on vibration' },
      { k: 'Supply', v: '3.3V / 5V' },
      { k: 'Note', v: 'Detects vibration events only. Does not measure 3-axis amplitude.' },
      { k: 'Placement', v: 'Mounted on motor body near bearing end' },
    ],
  },
  current: {
    name: 'ACS712 Current Sensor',
    color: 'var(--electric-blue)',
    icon: <Zap size={16} />,
    specs: [
      { k: 'Model', v: 'ACS712 (5A version)' },
      { k: 'Range', v: '±5A DC/AC' },
      { k: 'Sensitivity', v: '185 mV/A' },
      { k: 'Output', v: 'Analogue voltage (0–5V)' },
      { k: 'Supply', v: '5V DC' },
      { k: 'Placement', v: 'In-line with motor power supply cable' },
    ],
  },
  temperature: {
    name: 'DHT11 Temperature & Humidity',
    color: 'var(--green)',
    icon: <Thermometer size={16} />,
    specs: [
      { k: 'Model', v: 'DHT11' },
      { k: 'Temp Range', v: '0–50°C (±2°C accuracy)' },
      { k: 'Humidity', v: '20–90%RH (±5% accuracy)' },
      { k: 'Output', v: 'Digital 1-wire protocol' },
      { k: 'Supply', v: '3.3V / 5V' },
      { k: 'Placement', v: 'Mounted near motor to measure ambient conditions' },
    ],
  },
  esp32: {
    name: 'ESP32 DevKit V1 Controller',
    color: 'var(--cyan)',
    icon: <Cpu size={16} />,
    specs: [
      { k: 'Model', v: 'ESP32 DevKit V1' },
      { k: 'MCU', v: 'Xtensa LX6 dual-core 240MHz' },
      { k: 'Flash', v: '4MB · 520KB SRAM' },
      { k: 'Comms', v: 'Wi-Fi 802.11 b/g/n + USB Serial' },
      { k: 'ADC', v: '12-bit, 18 channels' },
      { k: 'Role', v: 'Data acquisition, Wi-Fi transmission, local display drive' },
    ],
  },
}

// ===== MAIN COMPONENT =====
export default function Machine3DView() {
  const { currentMachine, readings, thresholds, isDemoMode } = useApp()
  const [selectedSensor, setSelectedSensor] = useState(null)
  const sensorInfo = selectedSensor ? SENSOR_INFO[selectedSensor] : null

  return (
    <div className="page machine3d-page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">3D Machine Visualization</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO</span>}
          </div>
          <p className="page-subtitle">
            Interactive digital twin concept · Click sensor markers for details · Drag to rotate · Scroll to zoom
          </p>
        </div>
      </div>

      <div className="machine3d-layout">
        {/* 3D Canvas */}
        <div className="machine3d-canvas-wrap card" style={{ padding: 0, overflow: 'hidden', minHeight: 500 }}>
          <div className="machine3d-status-bar">
            <span className={`badge badge-${currentMachine.status === 'running' ? 'green' : 'orange'}`}>
              {currentMachine.status}
            </span>
            <span className="text-muted" style={{ fontSize: '0.72rem' }}>
              {currentMachine.name} · {currentMachine.id}
            </span>
            <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              Click sensor marker to inspect
            </span>
          </div>
          <Canvas
            camera={{ position: [5, 3, 5], fov: 45 }}
            style={{ background: 'transparent', height: '460px' }}
            shadows
          >
            <Suspense fallback={null}>
              <MotorScene
                selectedSensor={selectedSensor}
                onSelectSensor={setSelectedSensor}
                machineStatus={currentMachine.status}
                readings={readings}
                thresholds={thresholds}
              />
            </Suspense>
          </Canvas>
          <div className="machine3d-legend">
            {[
              { color: '#22D3EE', label: 'Normal sensor' },
              { color: '#F59E0B', label: 'Warning condition' },
              { color: '#EF4444', label: 'Critical condition' },
            ].map(item => (
              <div key={item.label} className="legend-item">
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel */}
        <div className="machine3d-info">
          {/* Sensor Info */}
          {sensorInfo ? (
            <div className="card animate-slide-in" style={{ marginBottom: '0.85rem' }}>
              <div className="machine3d-sensor-header" style={{ borderColor: sensorInfo.color }}>
                <div className="machine3d-sensor-icon" style={{ background: `${sensorInfo.color}22`, color: sensorInfo.color }}>
                  {sensorInfo.icon}
                </div>
                <div>
                  <div className="machine3d-sensor-name">{sensorInfo.name}</div>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '0 0', fontSize: '0.65rem', color: 'var(--text-muted)', height: 'auto' }}
                    onClick={() => setSelectedSensor(null)}
                  >
                    × Deselect
                  </button>
                </div>
              </div>
              {sensorInfo.specs.map(s => (
                <div key={s.k} className="machine3d-spec-row">
                  <span className="machine3d-spec-key">{s.k}</span>
                  <span className="machine3d-spec-val">{s.v}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="card" style={{ marginBottom: '0.85rem' }}>
              <div className="card-title">Sensor Guide</div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Click on a sensor marker in the 3D view to see its specifications and current status.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {Object.entries(SENSOR_INFO).map(([k, v]) => (
                  <button
                    key={k}
                    className="machine3d-sensor-btn"
                    onClick={() => setSelectedSensor(k)}
                  >
                    <span style={{ color: v.color }}>{v.icon}</span>
                    <span>{v.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Readings */}
          <div className="card" style={{ marginBottom: '0.85rem' }}>
            <div className="card-title">Live Readings</div>
            <div className="machine3d-live-readings">
              <div className="machine3d-live-row">
                <span style={{ color: 'var(--electric-blue)' }}><Zap size={13} /></span>
                <span>Current</span>
                <span className="mono">{readings.current.toFixed(2)} A</span>
              </div>
              <div className="machine3d-live-row">
                <span style={{ color: 'var(--orange)' }}><Thermometer size={13} /></span>
                <span>Temperature</span>
                <span className="mono">{readings.temperature.toFixed(1)} °C</span>
              </div>
              <div className="machine3d-live-row">
                <span style={{ color: 'var(--cyan)' }}><Activity size={13} /></span>
                <span>Vibration</span>
                <span className={readings.vibrationDetected ? 'text-orange' : 'text-green'}>
                  {readings.vibrationDetected ? 'Event' : 'Clear'}
                </span>
              </div>
            </div>
          </div>

          {/* Note */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <Info size={14} style={{ color: 'var(--blue-info)', flexShrink: 0 }} />
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                This is a conceptual digital twin representation. The 3D model is programmatically generated
                using Three.js primitives to illustrate sensor placement on an industrial motor.
                Sensor markers pulse when abnormal conditions are detected.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
