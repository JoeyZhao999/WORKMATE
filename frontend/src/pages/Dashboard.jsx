import { Link } from 'react-router-dom'
import { useFetch, Tag, fmtTime } from '../components/Page.jsx'
import { Sparkline, Ring, Bars, Progress } from '../components/Charts.jsx'
import Calendar from '../components/Calendar.jsx'
import { api } from '../api.js'

const WEEK = ['日', '一', '二', '三', '四', '五', '六']
const ago = (iso) => {
  const h = (Date.now() - new Date(iso).getTime()) / 36e5
  return h < 1 ? '刚刚' : h < 24 ? `${Math.floor(h)}小时前` : h < 48 ? '昨天' : `${Math.floor(h / 24)}天前`
}
const ACTION = { task: '待办任务', organize: '去整理', note: '待分类笔记' }
const KIND = { pdf: '#4a8cf0', docx: '#4a8cf0', pptx: '#f0903c', note: '#34b27b' }
const PROJ_COLOR = { doing: '#2eb872', paused: '#f0903c', planning: '#4a8cf0', done: '#2eb872' }
const fmtDeadline = (d) => (d ? d.slice(5).replace('-', '.') : '-')

function Card({ title, icon, more, to, className = '', children }) {
  return (
    <section className={`card ${className}`}>
      <header><h3><span className="ico">{icon}</span>{title}</h3>{more && <Link to={to}>{more} ›</Link>}</header>
      {children}
    </section>
  )
}

function Stat({ label, icon, value, unit, delta, deltaLabel, trend, tone }) {
  const color = { green: '#34b27b', blue: '#4a8cf0', orange: '#f0903c', purple: '#9b7bea' }[tone]
  return (
    <div className={`stat ${tone}`}>
      <div className="stat-top"><span className="ico">{icon}</span>{label}</div>
      <div className="stat-val">{String(value).padStart(2, '0')}<small>{unit}</small></div>
      <div className="delta">{delta >= 0 ? '↑' : '↓'} {delta >= 0 ? '+' : ''}{delta} {deltaLabel}</div>
      <div className="stat-spark"><Sparkline data={trend} color={color} /></div>
    </div>
  )
}

export default function Dashboard() {
  const { data: d, error, reload } = useFetch('/api/dashboard')
  if (error) return <div className="error">无法连接后端服务，请确认 FastAPI 已启动（{String(error.message)}）</div>
  if (!d) return <div className="loading">加载中…</div>

  const now = new Date(d.date + 'T00:00:00')
  const s = d.stats
  const handle = async (id) => { await api.post(`/api/captures/${id}/handle`); reload() }
  const genReview = async () => { await api.post('/api/reviews/generate'); location.assign('/review') }

  return (
    <>
      <div className="top">
        <div>
          <h1>个人工作管理 AI 工作台</h1>
          <p className="sub">高效管理 · 智能协同 · 持续成长</p>
        </div>
        <div className="search"><span>🔍</span><input placeholder="搜索任务、项目、文档、经验..." /></div>
        <div className="top-icons"><span className="bell">🔔<i>3</i></span><span>❔</span><span className="avatar">我</span></div>
      </div>
      <div className="greet">
        <span>☀️ 今天也要元气满满，开启高效工作的一天！</span>
        <span>📅 {now.getFullYear()}年{now.getMonth() + 1}月{now.getDate()}日 星期{WEEK[now.getDay()]}</span>
      </div>

      <div className="stats">
        <Stat tone="green" icon="✅" label="今日待办" value={s.todo_today.value} unit="项" delta={s.todo_today.delta} deltaLabel="较昨日" trend={s.todo_today.trend} />
        <Stat tone="blue" icon="📂" label="已完成任务" value={s.done.value} unit="项" delta={s.done.delta} deltaLabel="较昨日" trend={s.done.trend} />
        <Stat tone="orange" icon="⏱️" label="进行中项目" value={s.projects_doing.value} unit="个" delta={s.projects_doing.delta} deltaLabel="较上周" trend={s.projects_doing.trend} />
        <Stat tone="purple" icon="📄" label="待处理资料" value={s.pending_materials.value} unit="份" delta={s.pending_materials.delta} deltaLabel="较上周" trend={s.pending_materials.trend} />
        <div className="stat rate">
          <div className="stat-top">本周任务完成率</div>
          <Ring value={s.week_rate.value} size={104} />
          <div className="delta">↑ {s.week_rate.delta >= 0 ? '+' : ''}{s.week_rate.delta}% 较上周</div>
        </div>
      </div>

      <div className="grid-2 wide-left">
        <Card title="今日重点任务" icon="⭐" more="优先处理 · 高效完成" to="/tasks">
          {d.focus_tasks.map((t, i) => (
            <div className="focus" key={t.id}>
              <span className={`num n${i}`}>{String(i + 1).padStart(2, '0')}</span>
              <div className="focus-main"><b>{t.title}</b><Progress value={t.progress} /></div>
              <span className="pct">{t.progress}%</span>
              <span className="due">🕒 今天 {fmtTime(t.due_time)}</span>
              <Tag status={t.status} />
            </div>
          ))}
          {!d.focus_tasks.length && <p className="empty">今天还没有重点任务</p>}
        </Card>
        <Card title="今日工作日程" icon="📅" more="查看日历" to="/schedule">
          <div className="sched">
            <ul className="timeline">
              {d.events.map((e) => (
                <li key={e.id} className={e.status}>
                  <i /><time>{fmtTime(e.start_time)}</time><span>{e.title}</span><Tag status={e.status} />
                </li>
              ))}
              {!d.events.length && <p className="empty">今日暂无日程</p>}
            </ul>
            <Calendar today={now} />
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="项目管理" icon="🗂️" more="查看全部" to="/projects">
          <div className="projs">
            {d.projects.map((p) => (
              <div className="proj" key={p.id}>
                <b>{p.name}</b><Tag status={p.status} />
                <div className="big" style={{ color: PROJ_COLOR[p.status] }}>{p.progress}%</div>
                <Progress value={p.progress} color={PROJ_COLOR[p.status]} />
                <small>截止：{fmtDeadline(p.deadline)}</small>
              </div>
            ))}
          </div>
        </Card>
        <Card title="快捷收集" icon="⚡" more="查看全部" to="/captures">
          {d.captures.map((c) => (
            <div className="cap" key={c.id}>
              <span className="file" style={{ background: KIND[c.kind] }} />
              <span className="cap-name">{c.name}</span><time>{ago(c.created_at)}</time>
              <button className="chip" onClick={() => handle(c.id)}>{ACTION[c.action]}</button>
            </div>
          ))}
          {!d.captures.length && <p className="empty">收集箱已清空 🎉</p>}
        </Card>
      </div>

      <div className="grid-2">
        <Card title="资料与知识库" icon="📖">
          <div className="lib3">
            {[['work', '📄', '工作资料', '份'], ['knowledge', '💡', '个人知识', '条'], ['experience', '⭐', '经验素材', '条']].map(([k, ic, name, u]) => (
              <Link to={`/library/${k}`} key={k} className="lib">
                <div className="lib-ico">{ic}</div><div>{name}</div>
                <b>{d.library[k].count}<small>{u}</small></b><small>最近更新：{d.library[k].updated}</small>
              </Link>
            ))}
          </div>
        </Card>
        <Card title="工作复盘" icon="📶">
          <div className="review-box">
            <Ring value={d.review.rate} size={110} />
            <div className="rv">
              <b>今日复盘</b>
              <p>完成任务 <em>{d.review.done}</em> 项</p><p>待复盘 <em>{d.review.pending}</em> 项</p>
            </div>
            <div className="rv">
              <b>本周复盘</b>
              <p>关键项目 <em>{d.review.key_projects}</em> 个</p><p>经验沉淀 <em>{d.review.experiences}</em> 条</p>
              <button className="btn" onClick={genReview}>生成今日复盘 ›</button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="内容运营与获客" icon="✈️">
          <div className="content-op">
            <div className="thumb" />
            <ul>
              <li>本月发布 <b>{d.content.published} 篇</b></li>
              <li>累计阅读 <b>{(d.content.reads / 1e4).toFixed(1)} 万</b></li>
              <li>新增粉丝 <b>{d.content.new_fans.toLocaleString()}</b></li>
            </ul>
            <Bars data={d.content.trend} />
          </div>
        </Card>
        <Card title="经营数据概览" icon="📊" more="查看详情" to="/data">
          <div className="biz">
            <div><small>咨询客户</small><b>{d.business.inquiries} 人</b></div>
            <div><small>新增客户</small><b>{d.business.new_customers} 人</b></div>
            <div><small>成交订单</small><b>{d.business.orders} 单</b></div>
            <div><small>服务收入</small><b>¥{Math.round(d.business.revenue).toLocaleString()}</b></div>
          </div>
          <Sparkline data={d.business.trend} height={48} />
        </Card>
      </div>

      <section className="card result">
        <div className="result-title"><h2>🏆 今日工作成果</h2><small>稳步前行，持续创造价值！</small></div>
        <div className="result-items">
          <span>✔ 整理资料 <b>{d.today_result.materials} 份</b></span>
          <span>✔ 发布内容 <b>{d.today_result.published} 篇</b></span>
          <span>✔ 服务客户 <b>{d.today_result.customers} 位</b></span>
          <span>✔ 经验沉淀 <b>{d.today_result.experiences} 条</b></span>
        </div>
        <Ring value={d.today_result.rate} size={88} />
        <div className="slogan">持续积累，<br />成就更好的自己</div>
      </section>
    </>
  )
}
