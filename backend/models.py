from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
import datetime

class ExamRecord(Base):
    __tablename__ = "exam_records"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, index=True)
    student_name = Column(String)
    final_risk_score = Column(Integer)
    risk_status = Column(String)
    alt_tab_count = Column(Integer)
    copy_paste_count = Column(Integer)
    session_date = Column(DateTime, default=datetime.datetime.utcnow)