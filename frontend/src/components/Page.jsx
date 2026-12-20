import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

export function useFetch(url) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const reload = useCallback(() => api.get(url).then(setData).catch(setError), [url])
  useEffect(() => { reload() }, [reload])
  return { data, error, reload }
}

export function PageHeader({ title, sub, children }) {
  return (
    <div className="page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      <div className="page-actions">{children}</div>
    </div>
  )
}

export const STATUS = {
  todo: ['待开始', 'orange'], doing: ['进行中', 'green'], done: ['已完成', 'green'],
  planning: ['规划中', 'blue'], paused: ['待跟进', 'orange'], pending: ['待开始', 'orange'],
}
export function Tag({ status }) {
  const [label, color] = STATUS[status] || [status, 'gray']
  return <span className={`tag ${color}`}>{label}</span>
}

export const fmtTime = (t) => (t ? t.slice(0, 5) : '')
