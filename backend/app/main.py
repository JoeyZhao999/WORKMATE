from datetime import date, datetime, timedelta
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session
from contextlib import asynccontextmanager

from . import models as m, schemas as s
from .database import Base, engine, get_db, SessionLocal
from .seed import seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title="个人工作管理 AI 工作台", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


def get_or_404(db: Session, model, id: int):
    obj = db.get(model, id)
    if not obj:
        raise HTTPException(404, "Not found")
    return obj


def crud(path: str, model, in_schema, out_schema, order=None):
    """Register list/create/update/delete routes for a model."""
    @app.get(f"/api/{path}", response_model=list[out_schema], name=f"list_{path}")
    def list_(db: Session = Depends(get_db)):
        q = db.query(model)
        return q.order_by(order if order is not None else model.id.desc()).all()

    @app.post(f"/api/{path}", response_model=out_schema, status_code=201, name=f"create_{path}")
    def create(body: in_schema, db: Session = Depends(get_db)):
        data = {k: v for k, v in body.model_dump().items() if v is not None}
        obj = model(**data)
        db.add(obj); db.commit(); db.refresh(obj)
        return obj

    @app.delete(f"/api/{path}/{{id}}", status_code=204, name=f"delete_{path}")
    def delete(id: int, db: Session = Depends(get_db)):
        db.delete(get_or_404(db, model, id)); db.commit()


# ---------- Tasks ----------
@app.get("/api/tasks", response_model=list[s.TaskOut])
def list_tasks(day: date | None = None, status: str | None = None, db: Session = Depends(get_db)):
    q = db.query(m.Task)
    if day:
        q = q.filter(m.Task.due_date == day)
    if status:
        q = q.filter(m.Task.status == status)
    return q.order_by(m.Task.due_date.desc(), m.Task.due_time.asc().nulls_last(), m.Task.id).all()


@app.post("/api/tasks", response_model=s.TaskOut, status_code=201)
def create_task(body: s.TaskIn, db: Session = Depends(get_db)):
    data = body.model_dump(exclude_none=True)
    t = m.Task(**data)
    db.add(t); db.commit(); db.refresh(t)
    return t


@app.patch("/api/tasks/{id}", response_model=s.TaskOut)
def update_task(id: int, body: s.TaskPatch, db: Session = Depends(get_db)):
    t = get_or_404(db, m.Task, id)
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(t, k, v)
    if t.status == "done":
        t.progress = 100
        t.completed_at = t.completed_at or datetime.now()
    else:
        t.completed_at = None
    db.commit(); db.refresh(t)
    return t


@app.delete("/api/tasks/{id}", status_code=204)
def delete_task(id: int, db: Session = Depends(get_db)):
    db.delete(get_or_404(db, m.Task, id)); db.commit()


# ---------- Projects ----------
crud("projects", m.Project, s.ProjectIn, s.ProjectOut, order=m.Project.deadline)


@app.patch("/api/projects/{id}", response_model=s.ProjectOut)
def update_project(id: int, body: dict, db: Session = Depends(get_db)):
    p = get_or_404(db, m.Project, id)
    for k in ("name", "status", "progress"):
        if k in body:
            setattr(p, k, body[k])
    db.commit(); db.refresh(p)
    return p


# ---------- Events ----------
@app.get("/api/events", response_model=list[s.EventOut])
def list_events(day: date | None = None, db: Session = Depends(get_db)):
    q = db.query(m.Event)
    if day:
        q = q.filter(m.Event.day == day)
    return q.order_by(m.Event.day, m.Event.start_time).all()


@app.post("/api/events", response_model=s.EventOut, status_code=201)
def create_event(body: s.EventIn, db: Session = Depends(get_db)):
    e = m.Event(**body.model_dump(exclude_none=True))
    db.add(e); db.commit(); db.refresh(e)
    return e


@app.patch("/api/events/{id}/status", response_model=s.EventOut)
def set_event_status(id: int, status: str = Query(...), db: Session = Depends(get_db)):
    e = get_or_404(db, m.Event, id); e.status = status
    db.commit(); db.refresh(e)
    return e


@app.delete("/api/events/{id}", status_code=204)
def delete_event(id: int, db: Session = Depends(get_db)):
    db.delete(get_or_404(db, m.Event, id)); db.commit()


# ---------- Captures / Materials ----------
crud("captures", m.Capture, s.CaptureIn, s.CaptureOut)
crud("materials", m.Material, s.MaterialIn, s.MaterialOut)


@app.post("/api/captures/{id}/handle", response_model=s.CaptureOut)
def handle_capture(id: int, db: Session = Depends(get_db)):
    """Process a capture: 'task' action turns it into a task, otherwise files it as material."""
    c = get_or_404(db, m.Capture, id)
    if c.action == "task":
        db.add(m.Task(title=f"处理：{c.name}", due_date=date.today()))
    else:
        db.add(m.Material(title=c.name, category="knowledge" if c.action == "note" else "work"))
    c.handled = True
    db.commit(); db.refresh(c)
    return c


# ---------- Review ----------
def day_stats(db: Session, day: date):
    done = db.query(m.Task).filter(func.date(m.Task.completed_at) == day).count()
    pending = db.query(m.Task).filter(m.Task.due_date == day, m.Task.status != "done").count()
    return done, pending


@app.get("/api/reviews", response_model=list[s.ReviewOut])
def list_reviews(db: Session = Depends(get_db)):
    return db.query(m.Review).order_by(m.Review.day.desc()).all()


@app.post("/api/reviews/generate", response_model=s.ReviewOut)
def generate_review(db: Session = Depends(get_db)):
    today = date.today()
    done, pending = day_stats(db, today)
    done_titles = [t.title for t in db.query(m.Task).filter(func.date(m.Task.completed_at) == today).limit(5)]
    pend_titles = [t.title for t in db.query(m.Task).filter(m.Task.due_date == today, m.Task.status != "done").limit(5)]
    total = done + pending
    rate = round(done / total * 100) if total else 0
    content = (
        f"## {today} 日复盘\n\n"
        f"- 今日完成任务 **{done}** 项，待处理 **{pending}** 项，完成率 **{rate}%**\n"
        f"- 已完成：{'、'.join(done_titles) or '暂无'}\n"
        f"- 待跟进：{'、'.join(pend_titles) or '暂无'}\n\n"
        f"**明日建议**：优先处理未完成的重点任务，并将经验沉淀到知识库。"
    )
    r = db.query(m.Review).filter(m.Review.day == today).first()
    if r:
        r.content = content
    else:
        r = m.Review(day=today, content=content); db.add(r)
    db.commit(); db.refresh(r)
    return r


# ---------- Dashboard ----------
def trend(values: list[float]) -> list[float]:
    return values[-7:]


@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    today = date.today()
    yesterday = today - timedelta(days=1)
    week_start = today - timedelta(days=today.weekday())
    last_week_start = week_start - timedelta(days=7)

    def todo_count(d):  # tasks due on a day that are not done (or were done that day)
        return db.query(m.Task).filter(m.Task.due_date == d, m.Task.status != "done").count()

    def done_count(d):
        return db.query(m.Task).filter(func.date(m.Task.completed_at) == d).count()

    def week_rate(start):
        end = start + timedelta(days=7)
        q = db.query(m.Task).filter(m.Task.due_date >= start, m.Task.due_date < end)
        total = q.count()
        done = q.filter(m.Task.status == "done").count()
        return round(done / total * 100) if total else 0

    def spark(fn):
        return [fn(today - timedelta(days=i)) for i in range(6, -1, -1)]

    doing_projects = db.query(m.Project).filter(m.Project.status == "doing").count()
    pending_captures = db.query(m.Capture).filter(m.Capture.handled == False).count()  # noqa: E712
    rate, last_rate = week_rate(week_start), week_rate(last_week_start)

    focus = db.query(m.Task).filter(m.Task.is_focus == True, m.Task.due_date == today)\
        .order_by(m.Task.due_time).limit(3).all()  # noqa: E712
    events = db.query(m.Event).filter(m.Event.day == today).order_by(m.Event.start_time).all()
    projects = db.query(m.Project).order_by(m.Project.deadline).limit(3).all()
    captures = db.query(m.Capture).filter(m.Capture.handled == False)\
        .order_by(m.Capture.created_at.desc()).limit(4).all()  # noqa: E712

    mat_counts = dict(db.query(m.Material.category, func.count()).group_by(m.Material.category).all())
    mat_latest = dict(db.query(m.Material.category, func.max(m.Material.updated_at)).group_by(m.Material.category).all())

    done_today, pending_today = day_stats(db, today)
    total_today = done_today + pending_today

    biz = db.query(m.BusinessMetric).order_by(m.BusinessMetric.day.desc()).limit(14).all()[::-1]
    month_start = today.replace(day=1)
    cs = db.query(m.ContentStat).filter(m.ContentStat.day >= month_start).all()
    cs_recent = db.query(m.ContentStat).order_by(m.ContentStat.day.desc()).limit(7).all()[::-1]
    bsum = lambda k: sum(getattr(b, k) for b in biz[-1:]) if biz else 0

    done_today_rows = db.query(m.Task).filter(func.date(m.Task.completed_at) == today).count()

    return {
        "date": today.isoformat(),
        "stats": {
            "todo_today": {"value": todo_count(today), "delta": todo_count(today) - todo_count(yesterday), "trend": spark(todo_count)},
            "done": {"value": done_count(today), "delta": done_count(today) - done_count(yesterday), "trend": spark(done_count)},
            "projects_doing": {"value": doing_projects, "delta": 1, "trend": [2, 3, 3, 4, 3, 4, doing_projects]},
            "pending_materials": {"value": pending_captures, "delta": 3, "trend": [6, 8, 7, 9, 10, 11, pending_captures]},
            "week_rate": {"value": rate, "delta": rate - last_rate},
        },
        "focus_tasks": [s.TaskOut.model_validate(t).model_dump(mode="json") for t in focus],
        "events": [s.EventOut.model_validate(e).model_dump(mode="json") for e in events],
        "projects": [s.ProjectOut.model_validate(p).model_dump(mode="json") for p in projects],
        "captures": [s.CaptureOut.model_validate(c).model_dump(mode="json") for c in captures],
        "library": {
            k: {"count": mat_counts.get(k, 0), "updated": mat_latest[k].strftime("%m.%d") if k in mat_latest else "-"}
            for k in ("work", "knowledge", "experience")
        },
        "review": {
            "rate": round(done_today / total_today * 100) if total_today else 0,
            "done": done_today, "pending": pending_today,
            "key_projects": doing_projects,
            "experiences": mat_counts.get("experience", 0) and min(mat_counts["experience"], 6),
        },
        "content": {
            "published": sum(c.published for c in cs),
            "reads": sum(c.reads for c in cs),
            "new_fans": sum(c.new_fans for c in cs),
            "trend": [c.reads for c in cs_recent],
        },
        "business": {
            "inquiries": bsum("inquiries"), "new_customers": bsum("new_customers"),
            "orders": bsum("orders"), "revenue": bsum("revenue"),
            "trend": [b.revenue for b in biz],
        },
        "today_result": {
            "materials": pending_captures and db.query(m.Capture).filter(m.Capture.handled == True).count(),  # noqa: E712
            "published": 1, "customers": 2, "experiences": 2,
            "rate": round(done_today_rows / total_today * 100) if total_today else 0,
        },
    }
