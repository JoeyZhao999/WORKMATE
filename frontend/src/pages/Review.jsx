import { api } from '../api.js'
import { useFetch, PageHeader } from '../components/Page.jsx'

export default function Review() {
  const { data, reload } = useFetch('/api/reviews')
  return (
    <>
      <PageHeader title="每日复盘" sub="记录成长，沉淀经验">
        <button className="btn" onClick={async () => { await api.post('/api/reviews/generate'); reload() }}>生成今日复盘</button>
      </PageHeader>
      {data?.map((r) => <section className="card review-text" key={r.id}><pre>{r.content}</pre></section>)}
      {data?.length === 0 && <p className="empty">还没有复盘记录，点击右上角生成</p>}
    </>
  )
}
