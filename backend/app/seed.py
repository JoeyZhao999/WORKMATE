from datetime import date, datetime, time, timedelta
from sqlalchemy.orm import Session
from . import models as m


def seed(db: Session):
    if db.query(m.Task).count():
        return
    today = date.today()
    now = datetime.now()
    db.add_all([
        m.Task(title="完成季度工作汇报", progress=70, status="doing", is_focus=True, due_date=today, due_time=time(18, 0)),
        m.Task(title="整理客户项目资料", progress=45, status="todo", is_focus=True, due_date=today, due_time=time(20, 0)),
        m.Task(title="完成产品方案初稿", progress=85, status="doing", is_focus=True, due_date=today, due_time=time(22, 0)),
        m.Task(title="回复客户邮件", due_date=today, due_time=time(11, 0)),
        m.Task(title="更新周报模板", due_date=today),
        m.Task(title="预约下周评审会议", due_date=today),
        m.Task(title="竞品资料归档", due_date=today),
        m.Task(title="审阅合同条款", due_date=today),
    ])
    for i in range(5):
        db.add(m.Task(title=f"已完成任务 {i+1}", progress=100, status="done", due_date=today, completed_at=now))
    for i in range(1, 7):  # earlier days this week
        db.add(m.Task(title=f"历史完成任务 {i}", progress=100, status="done",
                      due_date=today - timedelta(days=i % 3 + 1), completed_at=now - timedelta(days=i % 3 + 1)))
    db.add_all([
        m.Project(name="季度汇报项目", status="doing", progress=75, deadline=today + timedelta(days=4)),
        m.Project(name="客户合作项目", status="paused", progress=48, deadline=today + timedelta(days=7)),
        m.Project(name="品牌建设项目", status="planning", progress=30, deadline=today + timedelta(days=12)),
        m.Project(name="内部流程优化", status="doing", progress=55, deadline=today + timedelta(days=20)),
    ])
    db.add_all([
        m.Event(title="团队工作会议", day=today, start_time=time(9, 0), status="done"),
        m.Event(title="客户方案沟通", day=today, start_time=time(10, 30), status="doing"),
        m.Event(title="项目资料整理", day=today, start_time=time(14, 0), status="pending"),
        m.Event(title="阶段工作复盘", day=today, start_time=time(16, 0), status="pending"),
    ])
    db.add_all([
        m.Capture(name="客户访谈记录.pdf", kind="pdf", action="task", created_at=now - timedelta(hours=2)),
        m.Capture(name="行业趋势分析报告.docx", kind="docx", action="organize", created_at=now - timedelta(hours=3)),
        m.Capture(name="竞品分析资料.pptx", kind="pptx", action="organize", created_at=now - timedelta(days=1)),
        m.Capture(name="工作灵感笔记.txt", kind="note", action="note", created_at=now - timedelta(days=1)),
    ])
    for cat, n in (("work", 120), ("knowledge", 86), ("experience", 48)):
        for i in range(n):
            db.add(m.Material(title=f"{cat}-{i+1}", category=cat, updated_at=now - timedelta(days=i % 3 + 1)))
    for i in range(14):
        d = today - timedelta(days=13 - i)
        db.add(m.BusinessMetric(day=d, inquiries=20 + (i * 7) % 17, new_customers=12 + (i * 5) % 13,
                                orders=8 + (i * 3) % 11, revenue=9000 + (i * 1370) % 11000))
        db.add(m.ContentStat(day=d, published=0 if i % 3 else 1, reads=3000 + (i * 911) % 9000, new_fans=40 + (i * 13) % 80))
    db.commit()
