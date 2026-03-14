from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class WorkLogBase(BaseModel):
    worker_name: str
    mold_name: str
    machine_type: str
    work_time: float
    work_date: Optional[datetime] = None

class WorkLogCreate(WorkLogBase):
    pass

class WorkLog(WorkLogBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True
