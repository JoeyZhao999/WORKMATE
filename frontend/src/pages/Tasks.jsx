import { useState } from 'react'
import { api } from '../api.js'
import { useFetch, PageHeader, Tag, fmtTime } from '../components/Page.jsx'
import { Progress } from '../components/Charts.jsx'

export default function Tasks() {
  const today = new Date().toLocaleDateString('sv')
  const { data, reload } = useFetch(`/api/tasks?day=${today}`)
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [focus, setFocus] = useState(false)

  const add = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    await api.post('/api/tasks', { title, is_focus: focus, due_time: time ? time + ':00' : null, due_date: today })
    setTitle(''); setTime(''); setFocus(false); reload()
  }
  const patch = async (t, body) => { await api.patch(`/api/tasks/${t.id}`, body); reload() }
  const remove = async (t) => { await api.del(`/api/tasks/${t.id}`); reload() }

  return (
    <>
      <PageHeader title="今日任务" sub="聚焦重点，逐项完成" />
      <form className="card form-row" onSubmit={add}>
        <input placeholder="添加新任务…" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <label><input type="checkbox" checked={focus} onChange={(e) => setFocus(e.target.checked)} /> 重点</label>
        <button className="btn">添加</button>
      </form>
      <section className="card">
        {data?.map((t) => (
          <div className={`row ${t.status === 'done' ? 'done' : ''}`} key={t.id}>
            <input type="checkbox" checked={t.status === 'done'} onChange={() => patch(t, { status: t.status === 'done' ? 'todo' : 'done' })} />
            <span className="grow">{t.is_focus && '⭐ '}{t.title}</span>
            <div style={{ width: 120 }}><Progress value={t.progress} /></div>
            <input type="range" min="0" max="100" step="5" value={t.progress}
              onChange={(e) => patch(t, { progress: +e.target.value, status: +e.target.value >= 100 ? 'done' : +e.target.value > 0 ? 'doing' : 'todo' })} />
            <span className="due">{fmtTime(t.due_time)}</span>
            <Tag status={t.status} />
            <button className="link" onClick={() => remove(t)}>删除</button>
          </div>
        ))}
        {data?.length === 0 && <p className="empty">今天还没有任务</p>}
      </section>
    </>
  )
}
