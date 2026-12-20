import { useState } from 'react'
import { api } from '../api.js'
import { useFetch, PageHeader } from '../components/Page.jsx'

const ACTION = { task: '转为任务', organize: '归档资料', note: '存为笔记' }

export default function Captures() {
  const { data, reload } = useFetch('/api/captures')
  const [f, setF] = useState({ name: '', action: 'organize' })
  const add = async (e) => {
    e.preventDefault()
    if (!f.name.trim()) return
    const ext = f.name.split('.').pop().toLowerCase()
    const kind = ['pdf', 'docx', 'pptx'].includes(ext) ? ext : 'note'
    await api.post('/api/captures', { ...f, kind })
    setF({ ...f, name: '' }); reload()
  }
  return (
    <>
      <PageHeader title="灵感收集" sub="随手记录，稍后整理" />
      <form className="card form-row" onSubmit={add}>
        <input placeholder="文件名或灵感，如：客户需求.pdf" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <select value={f.action} onChange={(e) => setF({ ...f, action: e.target.value })}>
          {Object.entries(ACTION).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn">收集</button>
      </form>
      <section className="card">
        {data?.map((c) => (
          <div className="row" key={c.id}>
            <span className="grow" style={{ opacity: c.handled ? 0.5 : 1 }}>{c.name}</span>
            <small>{new Date(c.created_at).toLocaleString('zh-CN')}</small>
            {c.handled ? <span className="tag green">已处理</span>
              : <button className="chip" onClick={async () => { await api.post(`/api/captures/${c.id}/handle`); reload() }}>{ACTION[c.action]}</button>}
            <button className="link" onClick={async () => { await api.del(`/api/captures/${c.id}`); reload() }}>删除</button>
          </div>
        ))}
      </section>
    </>
  )
}
