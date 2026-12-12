import React, { useState } from 'react'
import {
  Brain, AlertTriangle, CheckCircle, Zap, Thermometer,
  Activity, Clock, ChevronRight, Info, Wrench, FlaskConical,
  RefreshCw, TrendingUp
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { DEMO_ANALYSIS_HISTORY } from '../data/demoData'
import { format } from 'date-fns'
import './AIAnalysis.css'

function analyseReadings(readings, thresholds) {
  const issues = []
  let condition = 'healthy'
  let confidence = null // No fabricated confidence

  if (readings.current > thresholds.current.critical) {
    issues.push({ sensor: 'ACS712 (Current)', detail: `${readings.current.toFixed(2)}A exceeds critical threshold (${thresholds.current.critical}A)`, severity: 'critical' })
    condition = 'critical'
  } else if (readings.current > thresholds.current.warning) {
    issues.push({ sensor: 'ACS712 (Current)', detail: `${readings.current.toFixed(2)}A above warning threshold (${thresholds.current.warning}A)`, severity: 'warning' })
    if (condition === 'healthy') condition = 'warning'
  }

  if (readings.temperature > thresholds.temperature.critical) {
    issues.push({ sensor: 'DHT11 (Temperature)', detail: `${readings.temperature.toFixed(1)}°C exceeds critical threshold (${thresholds.temperature.critical}°C)`, severity: 'critical' })
    condition = 'critical'
  } else if (readings.temperature > thresholds.temperature.warning) {
    issues.push({ sensor: 'DHT11 (Temperature)', detail: `${readings.temperature.toFixed(1)}°C above warning threshold (${thresholds.temperature.warning}°C)`, severity: 'warning' })
    if (condition === 'healthy') condition = 'warning'
  }

  if (readings.vibrationEvents > thresholds.vibrationEvents.critical) {
    issues.push({ sensor: 'SW-420 (Vibration)', detail: `${readings.vibrationEvents} events detected – exceeds critical count`, severity: 'critical' })
    condition = 'critical'
  } else if (readings.vibrationEvents > thresholds.vibrationEvents.warning) {
    issues.push({ sensor: 'SW-420 (Vibration)', detail: `${readings.vibrationEvents} events detected – above warning count`, severity: 'warning' })
    if (condition === 'healthy') condition = 'warning'
  }

  const faultCategory = issues.length > 0
    ? (readings.current > thresholds.current.warning && readings.temperature > thresholds.temperature.warning)
      ? 'Possible Overload or Mechanical Abnormality'
      : readings.vibrationEvents > thresholds.vibrationEvents.warning
      ? 'Abnormal Vibration Activity'
      : readings.temperature > thresholds.temperature.warning
      ? 'Elevated Temperature'
      : 'High Motor Current'
    : null

  const recommendations = []
  if (readings.temperature > thresholds.temperature.warning)
    recommendations.push('Check ventilation around the motor and ensure adequate airflow.')
  if (readings.current > thresholds.current.warning)
    recommendations.push('Inspect mechanical load and electrical supply connections.')
  if (readings.vibrationEvents > thresholds.vibrationEvents.warning)
    recommendations.push('Inspect motor mounting bolts and check for loose components.')
  if (recommendations.length === 0)
    recommendations.push('No immediate action required. Continue routine monitoring.')

  return { condition, issues, faultCategory, recommendations, analysisType: 'threshold' }
}

export default function AIAnalysis() {
  const { readings, thresholds, isDemoMode } = useApp()
  const [result, setResult] = useState(null)
  const [analysing, setAnalysing] = useState(false)
  const [history, setHistory] = useState(DEMO_ANALYSIS_HISTORY)

  function handleAnalyse() {
    setAnalysing(true)
    setTimeout(() => {
      const r = analyseReadings(readings, thresholds)
      const entry = {
        id: `AN${Date.now()}`,
        timestamp: Date.now(),
        condition: r.condition,
        summary: r.faultCategory || 'Normal Operating Conditions',
        readings: { ...readings },
        detectedIssues: r.issues.map(i => i.detail),
        recommendation: r.recommendations.join(' '),
        analysisType: 'threshold',
      }
      setResult(r)
      setHistory(h => [entry, ...h])
      setAnalysing(false)
    }, 1800)
  }

  const condColor = result?.condition === 'healthy' ? 'var(--green)' : result?.condition === 'critical' ? 'var(--red)' : 'var(--orange)'
  const condLabel = result?.condition === 'healthy' ? 'Healthy Operation' : result?.condition === 'critical' ? 'Critical Condition' : 'Warning – Abnormal Parameters'

  return (
    <div className="page ai-page">
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">AI Fault Detection &amp; Analysis</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO DATA</span>}
          </div>
          <p className="page-subtitle">
            Rule-based condition analysis · Current sensor readings are used for diagnosis
          </p>
        </div>
      </div>

      <div className="ai-layout">
        {/* Left: Analysis Panel */}
        <div className="ai-left">
          {/* Sensor Readings */}
          <div className="card" style={{ marginBottom: '0.85rem' }}>
            <div className="card-title">Current Sensor Readings (Used in Analysis)</div>
            <div className="ai-readings-grid">
              <div className="ai-reading-item">
                <Zap size={14} style={{ color: 'var(--electric-blue)' }} />
                <div>
                  <div className="ai-reading-label">Motor Current</div>
                  <div className="ai-reading-value mono">{readings.current.toFixed(3)} A</div>
                </div>
                <span className="ai-reading-sensor">ACS712</span>
              </div>
              <div className="ai-reading-item">
                <Thermometer size={14} style={{ color: 'var(--orange)' }} />
                <div>
                  <div className="ai-reading-label">Temperature</div>
                  <div className="ai-reading-value mono">{readings.temperature.toFixed(1)} °C</div>
                </div>
                <span className="ai-reading-sensor">DHT11</span>
              </div>
              <div className="ai-reading-item">
                <Activity size={14} style={{ color: readings.vibrationDetected ? 'var(--orange)' : 'var(--green)' }} />
                <div>
                  <div className="ai-reading-label">Vibration</div>
                  <div className="ai-reading-value">{readings.vibrationDetected ? 'Event Detected' : 'No Event'}</div>
                </div>
                <span className="ai-reading-sensor">SW-420</span>
              </div>
              <div className="ai-reading-item">
                <TrendingUp size={14} style={{ color: 'var(--cyan)' }} />
                <div>
                  <div className="ai-reading-label">Vib. Events</div>
                  <div className="ai-reading-value mono">{readings.vibrationEvents}</div>
                </div>
                <span className="ai-reading-sensor">Counter</span>
              </div>
            </div>
          </div>

          {/* Analyse Button */}
          <div className="card" style={{ marginBottom: '0.85rem' }}>
            <div className="card-title">Condition Analysis</div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.6 }}>
              Click to run a rule-based analysis of the current sensor readings against configured thresholds.
              This identifies threshold violations and suggests maintenance actions.
            </p>
            <div className="ai-disclaimer">
              <Info size={13} />
              <span>
                This analysis uses threshold rules only. Advanced AI fault classification (bearing faults, shaft misalignment, unbalance)
                requires a validated trained model and appropriate sensors — not available in the current hardware configuration.
              </span>
            </div>
            <button
              className="btn btn-primary btn-lg"
              style={{ marginTop: '1rem', width: '100%', justifyContent: 'center' }}
              onClick={handleAnalyse}
              disabled={analysing}
            >
              {analysing ? (
                <><RefreshCw size={15} className="animate-spin" />Analysing…</>
              ) : (
                <><Brain size={15} />Analyse Machine</>
              )}
            </button>
          </div>

          {/* Result */}
          {result && (
            <div className={`card ai-result-card ai-result--${result.condition}`}>
              <div className="ai-result-header">
                {result.condition === 'healthy'
                  ? <CheckCircle size={20} style={{ color: 'var(--green)' }} />
                  : <AlertTriangle size={20} style={{ color: condColor }} />
                }
                <div>
                  <div className="ai-result-label" style={{ color: condColor }}>Analysis Result</div>
                  <div className="ai-result-title">{condLabel}</div>
                </div>
              </div>

              {result.faultCategory && (
                <div className="ai-fault-category">
                  <span className="ai-fault-label">Possible Fault Category</span>
                  <span className="ai-fault-value">{result.faultCategory}</span>
                </div>
              )}

              {result.issues.length > 0 && (
                <div className="ai-issues-list">
                  <div className="ai-issues-title">Detected Abnormal Parameters:</div>
                  {result.issues.map((issue, i) => (
                    <div key={i} className={`ai-issue-item ai-issue--${issue.severity}`}>
                      <AlertTriangle size={12} />
                      <div>
                        <div className="ai-issue-sensor">{issue.sensor}</div>
                        <div className="ai-issue-detail">{issue.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="ai-recommendations">
                <div className="ai-recommendations-title"><Wrench size={12} /> Recommended Actions</div>
                {result.recommendations.map((r, i) => (
                  <div key={i} className="ai-recommendation-item">
                    <ChevronRight size={11} />
                    <span>{r}</span>
                  </div>
                ))}
              </div>

              <div className="ai-result-note">
                <Info size={11} />
                Analysis type: Threshold-based rule engine · No ML model active
              </div>
            </div>
          )}
        </div>

        {/* Right: Future AI + History */}
        <div className="ai-right">
          {/* Future AI */}
          <div className="card ai-future-card" style={{ marginBottom: '0.85rem' }}>
            <div className="card-title">Advanced AI Classification (Future)</div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.6 }}>
              The following fault categories can be detected when a validated trained ML model and appropriate sensors are available.
            </p>
            {[
              { label: 'Bearing Fault', desc: 'Requires accelerometer (3-axis), FFT analysis', icon: '⚙' },
              { label: 'Unbalanced Rotor', desc: 'Requires accelerometer + vibration amplitude data', icon: '🔄' },
              { label: 'Shaft Misalignment', desc: 'Requires 3-axis vibration + current signature analysis', icon: '📐' },
              { label: 'Motor Overload', desc: 'Available with current sensor + load data + trained model', icon: '⚡' },
            ].map(item => (
              <div key={item.label} className="ai-future-item">
                <span className="ai-future-icon">{item.icon}</span>
                <div>
                  <div className="ai-future-label">{item.label}</div>
                  <div className="ai-future-desc">{item.desc}</div>
                </div>
                <span className="badge badge-gray">Not active</span>
              </div>
            ))}
            <div className="ai-disclaimer" style={{ marginTop: '0.75rem' }}>
              <FlaskConical size={13} />
              <span>These classifications require validated training data, adequate sensors and model testing before deployment.</span>
            </div>
          </div>

          {/* Analysis History */}
          <div className="card">
            <div className="card-title">Analysis History</div>
            <div className="ai-history-list">
              {history.map(h => (
                <div key={h.id} className={`ai-history-item ai-history--${h.condition}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.3rem' }}>
                    <span className={`badge badge-${h.condition === 'healthy' ? 'green' : h.condition === 'critical' ? 'red' : 'orange'}`}>
                      {h.condition}
                    </span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {format(new Date(h.timestamp), 'dd MMM HH:mm')}
                    </span>
                  </div>
                  <div className="ai-history-summary">{h.summary}</div>
                  <div className="ai-history-readings">
                    Current: {h.readings.current?.toFixed(2)}A &nbsp;·&nbsp;
                    Temp: {h.readings.temperature?.toFixed(1)}°C &nbsp;·&nbsp;
                    Vib: {h.readings.vibrationEvents}
                  </div>
                  {h.detectedIssues?.length > 0 && (
                    <div className="ai-history-issues">
                      {h.detectedIssues.slice(0, 2).map((issue, i) => (
                        <div key={i} className="ai-history-issue">· {issue}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
