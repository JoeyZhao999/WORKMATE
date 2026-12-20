# 个人工作管理 AI 工作台（WORKMATE）

一个面向个人的工作管理网页应用：集中管理任务、项目、日程、资料与复盘，并在总览页展示关键指标。界面参考 `个人AI工作台.jpg`。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | React 18、Vite、React Router（图表为手写 SVG，无额外图表库） |
| 后端 | FastAPI、SQLAlchemy 2、Pydantic 2、Uvicorn |
| 数据库 | PostgreSQL 16 |

## 目录结构

```
.
├── backend/              # FastAPI 服务
│   ├── app/
│   │   ├── main.py       # 路由与仪表盘聚合接口
│   │   ├── models.py     # 数据表模型
│   │   ├── schemas.py    # 请求/响应模型
│   │   ├── database.py   # 数据库连接
│   │   └── seed.py       # 首次启动的示例数据
│   ├── requirements.txt
│   └── .env.example
├── frontend/             # React 前端
│   └── src/
│       ├── pages/        # Dashboard、Tasks、Projects、Schedule、Captures、Library、Review
│       └── components/   # 图表、日历等通用组件
├── docker-compose.yml    # PostgreSQL
└── 个人AI工作台.jpg       # 设计稿
```

## 环境要求

- Node.js 18+
- Python 3.10+
- PostgreSQL 14+（或 Docker）

## 快速开始

### 1. 启动数据库

使用 Docker：

```bash
docker compose up -d
```

或使用自己的 PostgreSQL，创建用户和库：

```sql
CREATE USER workmate WITH PASSWORD 'workmate';
CREATE DATABASE workmate OWNER workmate;
```

### 2. 启动后端

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt # 国内网络可加 --index-url https://pypi.tuna.tsinghua.edu.cn/simple

# 默认连接 postgresql+psycopg2://workmate:workmate@localhost:5432/workmate
# 如需修改，设置环境变量（Windows 用 set，macOS/Linux 用 export）：
set DATABASE_URL=postgresql+psycopg2://用户:密码@主机:5432/库名

uvicorn app.main:app --reload --port 8000
```

首次启动会自动建表并写入示例数据。接口文档：<http://localhost:8000/docs>

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

访问 <http://localhost:5173>。开发服务器会把 `/api` 请求代理到 `localhost:8000`。

生产构建：`npm run build`，产物在 `frontend/dist`。

## 功能

| 模块 | 状态 | 说明 |
| --- | --- | --- |
| 工作总览 | 已完成 | 统计卡片、本周完成率、重点任务、日程与日历、项目、快捷收集、知识库、复盘、内容运营、经营数据、今日成果 |
| 今日任务 | 已完成 | 新增、勾选完成、调整进度、设为重点、删除 |
| 项目管理 | 已完成 | 新建项目、调整进度与状态、删除 |
| 日程安排 | 已完成 | 按日期查看，点击状态循环切换 |
| 灵感收集 | 已完成 | 收集文件或想法；处理时可转为任务或归档到资料库 |
| 资料库 / 个人知识库 / 经验素材库 | 已完成 | 按分类增删 |
| 每日复盘 | 已完成 | 根据当日任务完成情况生成复盘文本（规则生成，未接入大模型） |
| 工作成果、周报/月报、文件管理、全局搜索、AI 工作助手、数据管理、设置中心 | 未实现 | 显示“建设中”占位页 |

## 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/dashboard` | 总览页所需的全部聚合数据 |
| GET / POST | `/api/tasks` | 任务列表（支持 `day`、`status` 过滤）/ 新建 |
| PATCH / DELETE | `/api/tasks/{id}` | 更新 / 删除；状态置为 `done` 时进度自动为 100 |
| GET / POST | `/api/projects` | 项目列表 / 新建 |
| PATCH / DELETE | `/api/projects/{id}` | 更新 / 删除 |
| GET / POST | `/api/events` | 日程列表（支持 `day`）/ 新建 |
| PATCH | `/api/events/{id}/status` | 更新日程状态 |
| GET / POST | `/api/captures` | 收集箱 |
| POST | `/api/captures/{id}/handle` | 处理收集项（转任务或入库） |
| GET / POST | `/api/materials` | 资料（`category`: work / knowledge / experience） |
| GET | `/api/reviews` | 复盘记录 |
| POST | `/api/reviews/generate` | 生成（或覆盖）今日复盘 |

## 数据说明

- 表：`tasks`、`projects`、`events`、`captures`、`materials`、`reviews`、`business_metrics`、`content_stats`。
- 示例数据仅在 `tasks` 表为空时写入一次。要重置，清空数据库后重启后端即可。
- “内容运营”和“经营数据”目前只有示例数据，暂无录入页面。
- 表由 `create_all` 自动创建，没有迁移工具；改动表结构需手动处理，或后续引入 Alembic。

## 已知限制

- 没有用户登录，侧边栏的“个人中心”“退出登录”仅为展示。
- CORS 目前允许所有来源，部署前应收紧。
- 周完成率按任务到期日统计，不是按完成时间。
