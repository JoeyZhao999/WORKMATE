import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Tasks from './pages/Tasks.jsx'
import Projects from './pages/Projects.jsx'
import Schedule from './pages/Schedule.jsx'
import Captures from './pages/Captures.jsx'
import Library from './pages/Library.jsx'
import Review from './pages/Review.jsx'
import Placeholder from './pages/Placeholder.jsx'

const NAV = [
  { group: '工作中心', items: [
    ['/', '工作总览', '🏠'], ['/tasks', '今日任务', '✅'], ['/projects', '项目管理', '📁'],
    ['/schedule', '日程安排', '📅'], ['/results', '工作成果', '🏆'] ] },
  { group: '信息管理', items: [
    ['/captures', '灵感收集', '💡'], ['/library/work', '资料库', '📚'],
    ['/files', '文件管理', '🗂️'], ['/search', '全局搜索', '🔍'] ] },
  { group: '复盘成长', items: [
    ['/review', '每日复盘', '📝'], ['/reports', '周报/月报', '📊'],
    ['/library/knowledge', '个人知识库', '🧠'], ['/library/experience', '经验素材库', '⭐'] ] },
  { group: '系统管理', items: [
    ['/assistant', 'AI 工作助手', '🤖'], ['/data', '数据管理', '🗄️'], ['/settings', '设置中心', '⚙️'] ] },
]

export default function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">♥</div>
          <b>WORKMATE</b><small>人工工作管理</small>
        </div>
        {NAV.map((g) => (
          <div key={g.group}>
            <div className="nav-group">{g.group}</div>
            {g.items.map(([to, label, icon]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
                <span>{icon}</span>{label}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="side-foot">
          <div className="nav-item">👤 个人中心 ›</div>
          <div className="nav-item">⏻ 退出登录</div>
        </div>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/captures" element={<Captures />} />
          <Route path="/library/:category" element={<Library />} />
          <Route path="/review" element={<Review />} />
          <Route path="*" element={<Placeholder />} />
        </Routes>
      </main>
    </div>
  )
}
