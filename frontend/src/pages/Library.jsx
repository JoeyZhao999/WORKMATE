import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { useFetch, PageHeader } from '../components/Page.jsx'

const TABS = { work: '工作资料', knowledge: '个人知识库', experience: '经验素材库' }

export default function Library() {
  const { category } = useParams()
  const { data, reload } = useFetch('/api/materials')
  const [f, setF] = useState({ title: '', content: '' })
  const list = (data || []).filter((m) => m.category === category)
  const add = async (e) => {
    e.preventDefault()
    if (!f.title.trim()) return
    await api.post('/api/materials', { ...f, category })
    setF({ title: '', content: '' }); reload()
  }
  return (
    <>
      <PageHeader title={TABS[category] ?? '资料库'} sub={`共 ${list.length} 条`} />
      <div className="tabs">
        {Object.entries(TABS).map(([k, v]) => <Link key={k} to={`/library/${k}`} className={k === category ? 'on' : ''}>{v}</Link>)}
      </div>
      <form className="card form-row" onSubmit={add}>
        <input placeholder="标题" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input placeholder="内容摘要（可选）" value={f.content} onChange={(e) => setF({ ...f, content: e.target.value })} />
        <button className="btn">新增</button>
      </form>
      <section className="card">
        {list.slice(0, 100).map((m) => (
          <div className="row" key={m.id}>
            <span className="grow">{m.title}{m.content && <small> — {m.content}</small>}</span>
            <small>{new Date(m.updated_at).toLocaleDateString('zh-CN')}</small>
            <button className="link" onClick={async () => { await api.del(`/api/materials/${m.id}`); reload() }}>删除</button>
          </div>
        ))}
      </section>
    </>
  )
}
