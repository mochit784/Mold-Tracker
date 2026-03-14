import os
from sqlalchemy import create_all, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# クラウド環境 (Render等) の永続ディスク用パス、またはローカル
DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./mold_time_tracker.db")

# SQLite の場合、check_same_thread=False が必要
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
