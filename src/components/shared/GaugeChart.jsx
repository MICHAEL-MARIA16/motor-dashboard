import React from 'react'

export default function GaugeChart({ value = 0, max = 100, size = 160, status = 'healthy', label = '', unit = '%' }) {
  const radius = (size / 2) - 14
  const circumference = Math.PI * radius  // half circle
  const angle = -225  // start angle (bottom-left)
  const sweepAngle = 270  // degrees
  const progress = Math.min(1, Math.max(0, value / max))
  const strokeDashoffset = circumference * (1 - progress)

  const color = status === 'healthy' ? '#10B981' : status === 'warning' ? '#F59E0B' : '#EF4444'
  const bgColor = 'rgba(255,255,255,0.05)'

  // Convert polar to cartesian
  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  const cx = size / 2
  const cy = size / 2
  const startAngleDeg = -225 + 90  // relative to top (12 o'clock), going clockwise
  const endAngleDeg = startAngleDeg + sweepAngle

  // Build arc path
  function describeArc(cx, cy, r, startAngle, endAngle) {
    const start = polarToCartesian(cx, cy, r, startAngle)
    const end = polarToCartesian(cx, cy, r, endAngle)
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`
  }

  const bgPath = describeArc(cx, cy, radius, -135, 135)
  const fgEndAngle = -135 + sweepAngle * progress
  const fgPath = describeArc(cx, cy, radius, -135, fgEndAngle)

  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background track */}
        <path
          d={bgPath}
          fill="none"
          stroke={bgColor}
          strokeWidth={10}
          strokeLinecap="round"
        />
        {/* Foreground arc */}
        {progress > 0 && (
          <path
            d={fgPath}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color}88)` }}
          />
        )}

        {/* Center value */}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fill="#F1F5F9"
          fontSize={size * 0.18}
          fontWeight="700"
          fontFamily="Inter, sans-serif"
        >
          {Math.round(value)}{unit}
        </text>

        {/* Label */}
        {label && (
          <text
            x={cx}
            y={cy + 14}
            textAnchor="middle"
            fill={color}
            fontSize={size * 0.075}
            fontWeight="600"
            fontFamily="Inter, sans-serif"
            textTransform="uppercase"
          >
            {label}
          </text>
        )}
      </svg>
    </div>
  )
}
