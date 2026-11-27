from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.data_seed import (
    STUDENTS,
    EMAIL_TO_USN,
    SECTION_BENCHMARKS,
    TIMETABLES,
    SLOT_TIMES,
    LEADERSHIP,
    FACULTY,
    CAMPUS_HOLIDAYS,
    ACADEMIC_CALENDAR_EVENTS,
    IA2_EXAMS,
    seed_assignments_rows,
    get_next_long_holiday_stretch,
)
from app.syllabus_data import SYLLABUS_COURSES
from app.db import init_db, get_conn
from app.attendance_parser import load_and_verify_attendance, get_student_attendance
from app.rag import init_rag
from app.agent import run_copilot, export_mcp_tools_schema


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db(seed_assignments_fn=seed_assignments_rows)
    load_and_verify_attendance()
    init_rag()
    yield


app = FastAPI(
    title="BST Campus Copilot API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginRequest(BaseModel):
    email: str
    password: str


class GoogleVerifyRequest(BaseModel):
    email: str


class AssignmentToggleRequest(BaseModel):
    completed: bool


class ChatRequest(BaseModel):
    message: str
    history: list[dict] = []


def get_current_student(x_student_usn: str = Header(default="")):
    if not x_student_usn or x_student_usn not in STUDENTS:
        raise HTTPException(status_code=401, detail="Invalid or missing X-Student-USN header")
    return STUDENTS[x_student_usn]


@app.get("/health")
def health():
    return {"status": "ok", "campus": "Bosscoder School of Technology, Bengaluru"}


@app.post("/api/auth/login")
def login(req: LoginRequest):
    email = req.email.strip().lower()
    usn = EMAIL_TO_USN.get(email)
    if not usn or req.password.strip() != usn:
        raise HTTPException(status_code=401, detail="Invalid email or USN password")
    return {"student": STUDENTS[usn]}


@app.post("/api/auth/google-verify")
def google_verify(req: GoogleVerifyRequest):
    email = req.email.strip().lower()
    usn = EMAIL_TO_USN.get(email)
    if not usn:
        raise HTTPException(status_code=403, detail="Gmail account is not among the 5 registered BST students")
    return {"student": STUDENTS[usn]}


@app.get("/api/auth/me")
def me(student=Depends(get_current_student)):
    return {"student": student}


@app.get("/api/attendance")
def attendance(student=Depends(get_current_student)):
    return get_student_attendance(student["usn"])


@app.get("/api/marks")
def marks(student=Depends(get_current_student)):
    bench = SECTION_BENCHMARKS[student["section"]]
    subjects = []
    for subj_name, score in student["marks"].items():
        b = bench["subjects"][subj_name]
        subjects.append({
            "subject": subj_name,
            "score": score,
            "max": 30,
            "passed": score >= 12,
            "sec_avg": b["sec_avg"],
            "sec_high": b["sec_high"],
            "all_avg": b["all_avg"],
            "all_high": b["all_high"],
        })
    return {
        "student": {
            "usn": student["usn"],
            "name": student["name"],
            "section": student["section"],
            "ia1_overall_pct": student["ia1_overall_pct"],
            "ia1_total": student["ia1_total"],
            "ia1_max": student["ia1_max"],
            "vs_section": student["vs_section"],
            "passed_count": student["passed_count"],
        },
        "section_avg_pct": bench["section_avg_pct"],
        "cohort_avg_pct": bench["cohort_avg_pct"],
        "subjects": subjects,
    }


@app.get("/api/assignments")
def list_assignments(student=Depends(get_current_student)):
    conn = get_conn()
    rows = conn.execute(
        "SELECT id, usn, title, subject, course_code, description, due_date, status, completed FROM assignments WHERE usn = ? ORDER BY due_date ASC",
        (student["usn"],),
    ).fetchall()
    conn.close()
    return {"assignments": [dict(r) for r in rows]}


@app.patch("/api/assignments/{assignment_id}")
def toggle_assignment(assignment_id: str, req: AssignmentToggleRequest, student=Depends(get_current_student)):
    conn = get_conn()
    row = conn.execute(
        "SELECT due_date FROM assignments WHERE id = ? AND usn = ?",
        (assignment_id, student["usn"]),
    ).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Assignment not found")

    today = "2026-11-27"
    if req.completed:
        new_status = "completed"
    elif row["due_date"] < today:
        new_status = "overdue"
    else:
        new_status = "pending"

    conn.execute(
        "UPDATE assignments SET completed = ?, status = ? WHERE id = ? AND usn = ?",
        (1 if req.completed else 0, new_status, assignment_id, student["usn"]),
    )
    conn.commit()
    updated = conn.execute(
        "SELECT id, usn, title, subject, course_code, description, due_date, status, completed FROM assignments WHERE id = ? AND usn = ?",
        (assignment_id, student["usn"]),
    ).fetchone()
    conn.close()
    return {"assignment": dict(updated)}


@app.get("/api/syllabus")
def syllabus():
    return {"courses": SYLLABUS_COURSES}


@app.get("/api/faculty")
def faculty():
    return {"leadership": LEADERSHIP, "faculty": FACULTY}


@app.get("/api/timetable")
def timetable(student=Depends(get_current_student)):
    sec = student["section"]
    return {
        "section": sec,
        "classroom": TIMETABLES[sec]["classroom"],
        "slot_times": SLOT_TIMES,
        "days": TIMETABLES[sec]["days"],
    }


@app.get("/api/holidays")
def holidays():
    return {
        "holidays": CAMPUS_HOLIDAYS,
        "academic_calendar": ACADEMIC_CALENDAR_EVENTS,
        "next_long_holiday": get_next_long_holiday_stretch("2026-11-27", 3),
    }


@app.get("/api/ia2")
def ia2_schedule(student=Depends(get_current_student)):
    from datetime import date
    today = date(2026, 11, 27)
    bench = SECTION_BENCHMARKS[student["section"]]["subjects"]
    exams = []
    for ex in IA2_EXAMS:
        ex_date = date.fromisoformat(ex["date"])
        days_left = (ex_date - today).days
        ia1_key = ex.get("ia1_key")
        ia1_score = student["marks"].get(ia1_key) if ia1_key else None
        sec_avg = bench[ia1_key]["sec_avg"] if ia1_key and ia1_key in bench else None
        if ia1_score is not None and ia1_score < 12:
            priority = "critical"
        elif ia1_score is not None and sec_avg is not None and ia1_score < sec_avg:
            priority = "high"
        else:
            priority = "normal"
        exams.append({
            **ex,
            "days_left": days_left,
            "ia1_score": ia1_score,
            "ia1_sec_avg": sec_avg,
            "priority": priority,
        })
    return {
        "student": {
            "name": student["name"],
            "usn": student["usn"],
            "section": student["section"],
        },
        "exam_window": "3rd Dec – 9th Dec 2026",
        "freezing_date": "2026-12-16",
        "exams": exams,
    }


@app.post("/api/chat")
def chat(req: ChatRequest, student=Depends(get_current_student)):
    result = run_copilot(student["usn"], req.message, req.history)
    conn = get_conn()
    conn.execute(
        "INSERT INTO chat_history (usn, role, content, tools_used) VALUES (?, ?, ?, ?)",
        (student["usn"], "user", req.message, "[]"),
    )
    conn.execute(
        "INSERT INTO chat_history (usn, role, content, tools_used) VALUES (?, ?, ?, ?)",
        (student["usn"], "assistant", result["reply"], str(result["tools_used"])),
    )
    conn.commit()
    conn.close()
    return result


@app.get("/api/mcp/tools")
def mcp_tools():
    return {"tools": export_mcp_tools_schema()}
