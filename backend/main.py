from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from ml_engine import ml_engine
from database import engine, get_db
import models
import json
import asyncio
from reportlab.pdfgen import canvas
import os

# 1. Initialize Database Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="KAVACH AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_students: dict[str, WebSocket] = {}
        self.active_dashboards: list[WebSocket] = []
        self.student_data: dict[str, dict] = {}

    async def connect_student(self, student_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_students[student_id] = websocket

    async def connect_dashboard(self, websocket: WebSocket):
        await websocket.accept()
        self.active_dashboards.append(websocket)
        await websocket.send_json({"type": "INITIAL_STATE", "data": list(self.student_data.values())})

    def disconnect_student(self, student_id: str):
        if student_id in self.active_students:
            del self.active_students[student_id]

    def disconnect_dashboard(self, websocket: WebSocket):
        if websocket in self.active_dashboards:
            self.active_dashboards.remove(websocket)

    async def broadcast_to_dashboards(self, message: dict):
        for ws in self.active_dashboards:
            try:
                await ws.send_json(message)
            except Exception:
                pass

manager = ConnectionManager()

@app.get("/")
def root():
    return {"status": "KAVACH backend operational"}

# 2. Inject the Database Session into the WebSocket
@app.websocket("/ws/student/{student_id}")
async def websocket_student(websocket: WebSocket, student_id: str, db: Session = Depends(get_db)):
    await manager.connect_student(student_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
            telemetry = json.loads(data)
            
            assessment = ml_engine.predict_risk(telemetry)
            
            payload = {
                "student_id": student_id,
                "student_name": telemetry.get("student_name", f"Student-{student_id}"),
                "telemetry": telemetry,
                "assessment": assessment,
                "timestamp": telemetry.get("timestamp")
            }
            manager.student_data[student_id] = payload

            await manager.broadcast_to_dashboards({
                "type": "STUDENT_UPDATE",
                "data": payload
            })

    except WebSocketDisconnect:
        # Save the final exam record to the database on disconnect
        if student_id in manager.student_data:
            final_data = manager.student_data[student_id]
            record = models.ExamRecord(
                student_id=student_id,
                student_name=final_data["student_name"],
                final_risk_score=final_data["assessment"]["risk_score"],
                risk_status=final_data["assessment"]["status"],
                alt_tab_count=final_data["telemetry"].get("alt_tab_count", 0),
                copy_paste_count=final_data["telemetry"].get("copy_paste_count", 0)
            )
            db.add(record)
            db.commit()
            
        manager.disconnect_student(student_id)

@app.websocket("/ws/dashboard")
async def websocket_dashboard(websocket: WebSocket):
    await manager.connect_dashboard(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect_dashboard(websocket)

@app.get("/api/report/{student_id}")
def generate_report(student_id: str):
    if student_id not in manager.student_data:
        return {"error": "Student data not found or no telemetry received yet."}
    
    student = manager.student_data[student_id]
    pdf_path = f"{student_id}_Integrity_Report.pdf"
    
    c = canvas.Canvas(pdf_path)
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, 800, "KAVACH AI - Exam Integrity Report")
    
    c.setFont("Helvetica", 12)
    c.drawString(50, 760, f"Student Name: {student['student_name']}")
    c.drawString(50, 740, f"Student ID: {student_id}")
    c.drawString(50, 720, f"Timestamp: {student['timestamp']}")
    
    c.setFont("Helvetica-Bold", 12)
    c.drawString(50, 680, f"Final Risk Score: {student['assessment']['risk_score']}%")
    c.drawString(50, 660, f"Status Classification: {student['assessment']['status']}")
    
    c.setFont("Helvetica", 12)
    c.drawString(50, 620, "Machine Learning Anomaly Triggers:")
    
    y_position = 600
    for reason in student['assessment']['reasons']:
        c.drawString(70, y_position, f"- {reason}")
        y_position -= 20
        
    c.save()
    
    return FileResponse(pdf_path, media_type='application/pdf', filename=pdf_path)
@app.get("/api/records")
def get_all_records(db: Session = Depends(get_db)):
    # Fetch all saved exam sessions from the SQLite database
    records = db.query(models.ExamRecord).all()
    return records
@app.get("/api/save-test/{student_id}")
def manual_save_test(student_id: str, db: Session = Depends(get_db)):
    # Manually force a test record into the database
    record = models.ExamRecord(
        student_id=student_id,
        student_name="Aarav Sharma",
        final_risk_score=85,
        risk_status="DANGER",
        alt_tab_count=5,
        copy_paste_count=2
    )
    db.add(record)
    db.commit()
    return {"message": f"Successfully forced save for {student_id}!"}