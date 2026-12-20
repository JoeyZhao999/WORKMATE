# Backend
```
python -m venv .venv && .venv\Scripts\activate
pip install -r requirements.txt
set DATABASE_URL=postgresql+psycopg2://workmate:workmate@localhost:5432/workmate
uvicorn app.main:app --reload --port 8000
```
表结构与示例数据在首次启动时自动创建。API 文档: http://localhost:8000/docs
