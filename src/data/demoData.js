import { format, subMinutes, subHours, subDays } from 'date-fns'

// ===== MACHINE CONFIGURATION =====
export const MACHINES = [
  {
    id: 'M001',
    name: 'Demo Motor – M001',
    category: 'DC Motor',
    voltage: '12V DC',
    ratedCurrent: '5A',
    location: 'Lab Bench – Station A',
    installDate: '2024-09-15',
    status: 'running',
    description: 'Demonstration 12V DC motor used for prototype testing. Monitored via ESP32 DevKit V1 with SW-420 vibration sensor, ACS712 current sensor and DHT11 temperature/humidity sensor.',
    controller: 'ESP32 DevKit V1',
    firmware: 'MachineIQ-FW v1.2.0',
    sensors: [
      { id: 'S01', name: 'Vibration Sensor', model: 'SW-420', type: 'vibration', unit: 'event', status: 'connected' },
      { id: 'S02', name: 'Current Sensor', model: 'ACS712 (5A)', type: 'current', unit: 'A', status: 'connected' },
      { id: 'S03', name: 'Temperature & Humidity', model: 'DHT11', type: 'temperature', unit: '°C / %RH', status: 'connected' },
    ],
  },
]

// ===== THRESHOLDS =====
export const DEFAULT_THRESHOLDS = {
  current: { warning: 4.0, critical: 4.8 },
  temperature: { warning: 40, critical: 50 },
  humidity: { warning: 70, critical: 85 },
  vibrationEvents: { warning: 5, critical: 10 },
}

// ===== DEMO DATA GENERATORS =====

function seededNoise(seed, offset = 0) {
  const x = Math.sin(seed * 9301 + offset * 49297 + 233) * 0.5
  return x - Math.floor(x)
}

export function generateCurrentSeries(points = 60, intervalMs = 5000, now = Date.now()) {
  const data = []
  for (let i = points - 1; i >= 0; i--) {
    const t = now - i * intervalMs
    const noise = seededNoise(Math.floor(t / 1000), 1)
    const trend = 0.15 * Math.sin((i / points) * Math.PI * 2)
    const value = parseFloat((3.2 + trend + (noise - 0.5) * 0.6).toFixed(3))
    data.push({ time: t, value: Math.max(0.1, value), label: format(new Date(t), 'HH:mm:ss') })
  }
  return data
}

export function generateTemperatureSeries(points = 60, intervalMs = 5000, now = Date.now()) {
  const data = []
  for (let i = points - 1; i >= 0; i--) {
    const t = now - i * intervalMs
    const noise = seededNoise(Math.floor(t / 1000), 2)
    const riseEffect = (points - i) / points * 3
    const value = parseFloat((32 + riseEffect + (noise - 0.5) * 2.5).toFixed(1))
    data.push({ time: t, value, label: format(new Date(t), 'HH:mm:ss') })
  }
  return data
}

export function generateHumiditySeries(points = 60, intervalMs = 5000, now = Date.now()) {
  const data = []
  for (let i = points - 1; i >= 0; i--) {
    const t = now - i * intervalMs
    const noise = seededNoise(Math.floor(t / 1000), 3)
    const value = parseFloat((54 + (noise - 0.5) * 8).toFixed(1))
    data.push({ time: t, value, label: format(new Date(t), 'HH:mm:ss') })
  }
  return data
}

export function generateVibrationSeries(points = 60, intervalMs = 5000, now = Date.now()) {
  const data = []
  for (let i = points - 1; i >= 0; i--) {
    const t = now - i * intervalMs
    const noise = seededNoise(Math.floor(t / 1000), 4)
    const event = noise > 0.88 ? 1 : 0
    data.push({ time: t, value: event, label: format(new Date(t), 'HH:mm:ss') })
  }
  return data
}

// Generate historical data for analytics
export function generateDailyHistory(days = 7, now = Date.now()) {
  const data = []
  for (let i = days - 1; i >= 0; i--) {
    const t = now - i * 86400000
    const noise1 = seededNoise(i, 10)
    const noise2 = seededNoise(i, 20)
    const noise3 = seededNoise(i, 30)
    data.push({
      time: t,
      label: format(new Date(t), 'dd MMM'),
      avgCurrent: parseFloat((3.1 + (noise1 - 0.5) * 0.8).toFixed(2)),
      avgTemp: parseFloat((33 + (noise2 - 0.5) * 4).toFixed(1)),
      avgHumidity: parseFloat((54 + (noise3 - 0.5) * 6).toFixed(1)),
      vibrationEvents: Math.floor(noise1 * 12),
      uptime: Math.floor(90 + noise2 * 10),
      healthScore: Math.floor(72 + noise3 * 20),
    })
  }
  return data
}

// Get latest readings
export function getLatestReadings(now = Date.now()) {
  const seed = Math.floor(now / 10000)
  const n1 = seededNoise(seed, 1)
  const n2 = seededNoise(seed, 2)
  const n3 = seededNoise(seed, 3)
  const n4 = seededNoise(seed, 4)

  return {
    current: parseFloat((3.2 + (n1 - 0.5) * 0.6).toFixed(3)),
    temperature: parseFloat((34.5 + (n2 - 0.5) * 2).toFixed(1)),
    humidity: parseFloat((54 + (n3 - 0.5) * 6).toFixed(1)),
    vibrationDetected: n4 > 0.85,
    vibrationEvents: Math.floor(n4 * 10),
    timestamp: now,
  }
}

// Calculate health score from readings
export function calculateHealthScore(readings, thresholds) {
  let score = 100

  const { current, temperature, humidity, vibrationEvents } = readings
  const th = thresholds || DEFAULT_THRESHOLDS

  if (current > th.current.critical) score -= 30
  else if (current > th.current.warning) score -= 15

  if (temperature > th.temperature.critical) score -= 25
  else if (temperature > th.temperature.warning) score -= 12

  if (vibrationEvents > th.vibrationEvents.critical) score -= 25
  else if (vibrationEvents > th.vibrationEvents.warning) score -= 12

  if (humidity > th.humidity.critical) score -= 10
  else if (humidity > th.humidity.warning) score -= 5

  return Math.max(0, Math.min(100, score))
}

export function getHealthStatus(score) {
  if (score >= 75) return 'healthy'
  if (score >= 50) return 'warning'
  return 'critical'
}

// ===== DEMO ALERTS =====
export const DEMO_ALERTS = [
  {
    id: 'A001',
    title: 'High Temperature Detected',
    description: 'Ambient temperature exceeded warning threshold of 40°C. Monitor closely.',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    sensor: 'DHT11 (Temperature)',
    sensorId: 'S03',
    severity: 'warning',
    timestamp: Date.now() - 1800000,
    status: 'active',
    action: 'Check ventilation around the motor. Ensure ambient airflow is adequate.',
  },
  {
    id: 'A002',
    title: 'Vibration Event Cluster',
    description: 'Multiple vibration events detected within a short interval (8 events in 2 minutes).',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    sensor: 'SW-420 (Vibration)',
    sensorId: 'S01',
    severity: 'warning',
    timestamp: Date.now() - 3600000,
    status: 'acknowledged',
    action: 'Inspect motor mounting and check for loose components.',
  },
  {
    id: 'A003',
    title: 'Current Above Normal Range',
    description: 'Motor current reading of 4.2A exceeds normal operating range (warning at 4.0A).',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    sensor: 'ACS712 (Current)',
    sensorId: 'S02',
    severity: 'warning',
    timestamp: Date.now() - 7200000,
    status: 'resolved',
    action: 'Inspect motor load and electrical connections.',
  },
  {
    id: 'A004',
    title: 'System Startup',
    description: 'MachineIQ monitoring system initialised successfully in demo mode.',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    sensor: 'System',
    sensorId: null,
    severity: 'info',
    timestamp: Date.now() - 86400000,
    status: 'resolved',
    action: 'No action required.',
  },
]

// ===== DEMO MAINTENANCE =====
export const DEMO_MAINTENANCE = [
  {
    id: 'MT001',
    title: 'Monthly Inspection',
    description: 'General motor inspection: check electrical connections, clean dust from motor body, verify vibration levels.',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    scheduledDate: format(new Date(Date.now() + 7 * 86400000), 'yyyy-MM-dd'),
    type: 'preventive',
    priority: 'medium',
    status: 'scheduled',
    technician: 'Lab Technician',
    estimatedDuration: '45 min',
    tasks: ['Visual inspection', 'Connection check', 'Vibration baseline', 'Clean motor body'],
  },
  {
    id: 'MT002',
    title: 'Sensor Calibration Check',
    description: 'Verify DHT11 and ACS712 readings against calibrated reference instruments.',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    scheduledDate: format(new Date(Date.now() + 14 * 86400000), 'yyyy-MM-dd'),
    type: 'calibration',
    priority: 'low',
    status: 'scheduled',
    technician: 'Lab Technician',
    estimatedDuration: '30 min',
    tasks: ['DHT11 calibration', 'ACS712 zero offset check', 'SW-420 sensitivity test'],
  },
  {
    id: 'MT003',
    title: 'Initial Installation Inspection',
    description: 'Completed installation inspection and sensor placement verification.',
    machine: 'M001',
    machineName: 'Demo Motor – M001',
    scheduledDate: '2024-09-15',
    completedDate: '2024-09-15',
    type: 'installation',
    priority: 'high',
    status: 'completed',
    technician: 'Lab Technician',
    estimatedDuration: '2 hours',
    remarks: 'Sensors installed and verified. ESP32 firmware flashed and tested. All readings nominal.',
    tasks: ['Motor mounting', 'Sensor installation', 'Firmware flash', 'System test'],
  },
]

// ===== DEMO AI ANALYSIS HISTORY =====
export const DEMO_ANALYSIS_HISTORY = [
  {
    id: 'AN001',
    timestamp: Date.now() - 3600000,
    condition: 'warning',
    summary: 'Elevated Temperature and Vibration Activity',
    readings: { current: 3.4, temperature: 38.5, humidity: 56, vibrationEvents: 7 },
    detectedIssues: ['Temperature above normal range', 'Multiple vibration events detected'],
    recommendation: 'Monitor temperature trend. Inspect motor mounting for vibration sources.',
    analysisType: 'threshold',
  },
  {
    id: 'AN002',
    timestamp: Date.now() - 86400000,
    condition: 'healthy',
    summary: 'Normal Operating Conditions',
    readings: { current: 3.1, temperature: 33.2, humidity: 52, vibrationEvents: 1 },
    detectedIssues: [],
    recommendation: 'No action required. Continue routine monitoring.',
    analysisType: 'threshold',
  },
]
