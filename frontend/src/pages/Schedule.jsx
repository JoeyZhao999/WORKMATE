import { useState } from 'react'
import { api } from '../api.js'
import { useFetch, PageHeader, Tag, fmtTime } from '../components/Page.jsx'

export default function Schedule() {
  const [day, setDay] = useState(new Date().toLocaleDateString('sv'))
  const { data, reload } = useFetch(`/api/events?day=${day}`)
  const [f, setF] = useState({ title: '', time: '09:00' })
  const add = async (e) => {
    e.preventDefault()
    if (!f.title.trim()) return
    await api.post('/api/events', { title: f.title, day, start_time: f.time + ':00' })
    setF({ ...f, title: '' }); reload()
  }
  const next = { pending: 'doing', doing: 'done', done: 'pending' }
  return (
    <>
      <PageHeader title="日程安排" sub="合理规划每一天">
        <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
      </PageHeader>
      <form className="card form-row" onSubmit={add}>
        <input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} />
        <input placeholder="日程内容…" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <button className="btn">添加日程</button>
      </form>
      <section className="card">
        {data?.map((e) => (
          <div className="row" key={e.id}>
            <time>{fmtTime(e.start_time)}</time><span className="grow">{e.title}</span>
            <button className="link" onClick={async () => { await api.patch(`/api/events/${e.id}/status?status=${next[e.status]}`); reload() }}><Tag status={e.status} /></button>
            <button className="link" onClick={async () => { await api.del(`/api/events/${e.id}`); reload() }}>删除</button>
          </div>
        ))}
        {data?.length === 0 && <p className="empty">当天暂无日程</p>}
      </section>
    </>
  )
}
