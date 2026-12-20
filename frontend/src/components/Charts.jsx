export function Sparkline({ data = [], color = '#34b27b', height = 36 }) {
  if (data.length < 2) return <div style={{ height }} />
  const w = 160
  const min = Math.min(...data), max = Math.max(...data)
  const span = max - min || 1
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, height - 3 - ((v - min) / span) * (height - 8)])
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  const id = 'g' + color.replace('#', '')
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" width="100%" height={height}>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity=".3" /><stop offset="1" stopColor={color} stopOpacity="0" />
      </linearGradient></defs>
      <path d={`${line} L${w} ${height} L0 ${height} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Ring({ value = 0, size = 96, stroke = 10, color = '#2eb872', children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e3efe9" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      </svg>
      <div className="ring-text">{children ?? <b>{value}<small>%</small></b>}</div>
    </div>
  )
}

export function Bars({ data = [], color = '#34b27b', height = 70 }) {
  const max = Math.max(...data, 1)
  return (
    <div className="bars" style={{ height }}>
      {data.map((v, i) => <i key={i} style={{ height: `${Math.max(8, (v / max) * 100)}%`, background: color, opacity: 0.35 + 0.65 * (i / data.length) }} />)}
    </div>
  )
}

export function Progress({ value, color = '#2eb872' }) {
  return <div className="progress"><i style={{ width: `${value}%`, background: color }} /></div>
}
