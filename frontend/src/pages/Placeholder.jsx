import { PageHeader } from '../components/Page.jsx'

export default function Placeholder() {
  return (
    <>
      <PageHeader title="功能建设中" sub="该模块将在后续版本提供" />
      <section className="card"><p className="empty">🚧 敬请期待</p></section>
    </>
  )
}
