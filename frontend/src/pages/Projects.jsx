import { useState } from 'react'
import { api } from '../api.js'
import { useFetch, PageHeader, Tag } from '../components/Page.jsx'
import { Progress } from '../components/Charts.jsx'

export default function Projects() {
  const { data, reload } = useFetch('/api/projects')
  const [f, setF] = useState({ name: '', deadline: '' })
  const add = async (e) => {
    e.preventDefault()
    if (!f.name.trim()) return
    await api.post('/api/projects', { name: f.name, deadline: f.deadline || null, status: 'planning' })
    setF({ name: '', deadline: '' }); reload()
  }
  const patch = async (p, body) => { await api.patch(`/api/projects/${p.id}`, body); reload() }
  return (
    <>
      <PageHeader title="项目管理" sub="掌握每个项目的进度与节点" />
      <form className="card form-row" onSubmit={add}>
        <input placeholder="新项目名称…" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input type="date" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} />
        <button className="btn">新建项目</button>
      </form>
      <div className="proj-grid">
        {data?.map((p) => (
          <section className="card" key={p.id}>
            <div className="row"><b className="grow">{p.name}</b><Tag status={p.status} /></div>
            <div className="big">{p.progress}%</div>
            <Progress value={p.progress} />
            <input type="range" min="0" max="100" step="5" value={p.progress} onChange={(e) => patch(p, { progress: +e.target.value })} />
            <div className="row">
              <small className="grow">截止：{p.deadline ?? '-'}</small>
              <select value={p.status} onChange={(e) => patch(p, { status: e.target.value })}>
                <option value="planning">规划中</option><option value="doing">进行中</option>
                <option value="paused">待跟进</option><option value="done">已完成</option>
              </select>
              <button className="link" onClick={async () => { await api.del(`/api/projects/${p.id}`); reload() }}>删除</button>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
