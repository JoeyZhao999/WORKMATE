from datetime import date, time, datetime
from pydantic import BaseModel, ConfigDict


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class TaskIn(BaseModel):
    title: str
    progress: int = 0
    status: str = "todo"
    is_focus: bool = False
    due_date: date | None = None
    due_time: time | None = None


class TaskPatch(BaseModel):
    title: str | None = None
    progress: int | None = None
    status: str | None = None
    is_focus: bool | None = None
    due_date: date | None = None
    due_time: time | None = None


class TaskOut(ORM, TaskIn):
    id: int
    due_date: date
    completed_at: datetime | None = None


class ProjectIn(BaseModel):
    name: str
    status: str = "planning"
    progress: int = 0
    deadline: date | None = None


class ProjectOut(ORM, ProjectIn):
    id: int


class EventIn(BaseModel):
    title: str
    day: date | None = None
    start_time: time
    status: str = "pending"


class EventOut(ORM, EventIn):
    id: int
    day: date


class CaptureIn(BaseModel):
    name: str
    kind: str = "note"
    action: str = "organize"


class CaptureOut(ORM, CaptureIn):
    id: int
    handled: bool
    created_at: datetime


class MaterialIn(BaseModel):
    title: str
    category: str
    content: str | None = None


class MaterialOut(ORM, MaterialIn):
    id: int
    updated_at: datetime


class ReviewOut(ORM):
    id: int
    day: date
    content: str
