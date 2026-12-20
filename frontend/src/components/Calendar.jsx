import { useState } from 'react'

export default function Calendar({ today = new Date() }) {
  const [cur, setCur] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const y = cur.getFullYear(), mo = cur.getMonth()
  const lead = (new Date(y, mo, 1).getDay() + 6) % 7 // Monday first
  const days = new Date(y, mo + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const isToday = (d) => d && y === today.getFullYear() && mo === today.getMonth() && d === today.getDate()
  return (
    <div className="cal">
      <div className="cal-head">
        <button onClick={() => setCur(new Date(y, mo - 1, 1))}>‹</button>
        <b>{y}年{mo + 1}月</b>
        <button onClick={() => setCur(new Date(y, mo + 1, 1))}>›</button>
      </div>
      <div className="cal-grid">
        {['一', '二', '三', '四', '五', '六', '日'].map((d) => <span key={d} className="dow">{d}</span>)}
        {cells.map((d, i) => <span key={i} className={isToday(d) ? 'today' : ''}>{d}</span>)}
      </div>
    </div>
  )
}
