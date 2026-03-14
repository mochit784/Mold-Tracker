import io
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, Request, Query, Response
from fastapi.responses import HTMLResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

import models
import schemas
from database import SessionLocal, engine

# テーブル作成
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Mold Work Tracker")

# 静的ファイル・テンプレート設定
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


# DB セッション依存関係
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── ページ ──────────────────────────────────────
@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    # キャッシュ回避用のバージョン番号として現在時刻のミリ秒を使用
    version = int(datetime.now().timestamp() * 1000)
    return templates.TemplateResponse("index.html", {"request": request, "version": version})


# ── API ─────────────────────────────────────────
@app.get("/api/worklogs")
def list_worklogs(skip: int = 0, limit: int = 200, db: Session = Depends(get_db)):
    logs = (
        db.query(models.WorkLog)
        .order_by(models.WorkLog.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return logs


@app.post("/api/worklogs", status_code=201)
def create_worklog(payload: schemas.WorkLogCreate, db: Session = Depends(get_db)):
    db_log = models.WorkLog(
        worker_name=payload.worker_name,
        mold_name=payload.mold_name,
        machine_type=payload.machine_type,
        work_time=payload.work_time,
        work_date=payload.work_date,
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    return db_log


@app.delete("/api/worklogs/{log_id}", status_code=204)
def delete_worklog(log_id: int, db: Session = Depends(get_db)):
    log = db.query(models.WorkLog).filter(models.WorkLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="記録が見つかりません")
    db.delete(log)
    db.commit()
    return None


# ── 金型名リスト ──
@app.get("/api/mold-names")
def list_mold_names(db: Session = Depends(get_db)):
    """過去に使われた金型名のユニークリスト"""
    rows = (
        db.query(models.WorkLog.mold_name)
        .distinct()
        .order_by(models.WorkLog.mold_name)
        .all()
    )
    return [r[0] for r in rows]


# ── 作業者名リスト ──
@app.get("/api/worker-names")
def list_worker_names(db: Session = Depends(get_db)):
    """過去に使われた作業者名のユニークリスト"""
    rows = (
        db.query(models.WorkLog.worker_name)
        .filter(models.WorkLog.worker_name != "-")
        .distinct()
        .order_by(models.WorkLog.worker_name)
        .all()
    )
    return [r[0] for r in rows]


# ── 管理用 API (名称整理) ──
@app.delete("/api/management/worker")
def delete_worker_name(name: str = Query(...), db: Session = Depends(get_db)):
    """指定された作業者名のレコードをすべて削除"""
    db.query(models.WorkLog).filter(models.WorkLog.worker_name == name).delete(synchronize_session=False)
    db.commit()
    return {"message": f"作業者 '{name}' の記録をすべて削除しました"}


@app.delete("/api/management/mold")
def delete_mold_name(name: str = Query(...), db: Session = Depends(get_db)):
    """指定された金型名のレコードをすべて削除"""
    db.query(models.WorkLog).filter(models.WorkLog.mold_name == name).delete(synchronize_session=False)
    db.commit()
    return {"message": f"金型 '{name}' の記録をすべて削除しました"}
