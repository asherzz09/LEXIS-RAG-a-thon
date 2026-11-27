import json
import re
from typing import TypedDict, Annotated, Sequence
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage, ToolMessage
from langchain_core.tools import tool
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode

from .config import GEMINI_API_KEY, GROQ_API_KEY
from .data_seed import (
    STUDENTS,
    SECTION_BENCHMARKS,
    TIMETABLES,
    SLOT_TIMES,
    IA2_EXAMS,
    get_next_long_holiday_stretch,
)
from .attendance_parser import get_student_attendance
from .db import get_conn
from .rag import query_knowledge

MONTH_ALIASES = {
    "aug": "2026-08", "august": "2026-08",
    "sep": "2026-09", "sept": "2026-09", "september": "2026-09",
    "oct": "2026-10", "october": "2026-10",
    "nov": "2026-11", "november": "2026-11",
    "dec": "2026-12", "december": "2026-12",
}

MONTH_LABELS = {
    "2026-08": "Aug 2026",
    "2026-09": "Sep 2026",
    "2026-10": "Oct 2026",
    "2026-11": "Nov 2026",
    "2026-12": "Dec 2026",
}

TOOL_PILL_LABELS = {
    "get_monthly_attendance": "Queried Attendance Sheet",
    "get_subject_attendance": "Checked Subject Attendance",
    "get_exam_marks": "Checked IA1 Marks",
    "get_ia2_schedule": "Checked IA2 Schedule & Syllabus",
    "get_assignments": "Checked Assignments DB",
    "get_next_long_holiday": "Scanned Holiday Calendar",
    "get_timetable": "Checked Section Timetable",
    "get_bst_college_info": "Checked BST College & Admissions",
    "search_campus_knowledge": "Searched Syllabus RAG",
}

BST_ADMISSION_URL = "https://www.bosscoderacademy.com/school-of-technology/admission"

BST_COLLEGE_INFO = {
    "overview": "Bosscoder School of Technology (BST) is a private, industry-integrated undergraduate college in Bengaluru offering a 4-year B.Tech in Computer Science & Artificial Intelligence, awarded in collaboration with S-VYASA University (UGC-recognised, AICTE-approved, NAAC A+ accredited).",
    "location": "Ground floor, Tower-C, Sattva Global City, Mysore Rd, RV Vidyaniketan, Rajarajeshwari Nagar, Bengaluru, Karnataka 560059.",
    "contact": "+91 79824 98235 | Hours: Mon–Sat, 9:00 AM – 6:00 PM.",
    "program": "Hands-on projects, coding labs, 1:1 mentorship from working tech engineers, and a 1-year industry internship.",
    "admissions": "Requires Class 12 with PCM, followed by the online Bosscoder Scholastic Admission Test (BSAT) (mathematics and logical reasoning), a personal interview, and counselling.",
    "fees_scholarships": "Listed total fees: ~₹18,00,000. Scholarships up to 100% (merit & need-based) plus an additional 10% Women in Tech scholarship for eligible female candidates.",
    "outcomes": "Placement support is provided (placement is not guaranteed; full B.Tech graduating outcomes are still maturing as a newer campus). Broader Bosscoder Academy figures cite up to 91% placement rates and packages up to ₹99 LPA.",
}


@tool
def get_monthly_attendance(usn: str, month_name: str = "November") -> str:
    """Get exact classes attended, total classes held, percentage, and days missed for a student in a given month (e.g., August, September, October, November)."""
    data = get_student_attendance(usn)
    key = month_name.strip().lower()
    mon_code = MONTH_ALIASES.get(key)
    if not mon_code:
        # Try matching YYYY-MM or substring
        for k, v in MONTH_ALIASES.items():
            if k in key:
                mon_code = v
                break
    if not mon_code or mon_code not in data["months"]:
        return json.dumps({
            "error": f"No attendance sessions recorded for '{month_name}'.",
            "available_months": list(data["months"].keys()),
            "overall": f"{data['total_attended']} / {data['total_held']} ({data['overall_percentage']}%)",
        })
    m = data["months"][mon_code]
    return json.dumps({
        "student": data["name"],
        "usn": usn,
        "section": data["section"],
        "month": MONTH_LABELS.get(mon_code, mon_code),
        "summary": f"{m['attended']} out of {m['held']} classes in {MONTH_LABELS.get(mon_code, mon_code)} ({m['percentage']}%)",
        "attended": m["attended"],
        "held": m["held"],
        "percentage": m["percentage"],
        "days_missed": m["days_missed"],
        "overall_semester": f"{data['total_attended']} / {data['total_held']} ({data['overall_percentage']}%)",
    })


@tool
def get_subject_attendance(usn: str, subject_query: str = "all") -> str:
    """Get subject-wise attendance percentage mapped via the student's Section A or Section B timetable, plus exact classes needed to reach 75% or safe skips remaining."""
    data = get_student_attendance(usn)
    q = subject_query.strip().lower()
    subjects = data["subjects"]
    if q and q != "all":
        matched = [s for s in subjects if q in s["subject"].lower() or q in s["code"].lower() or q in s["full_name"].lower()]
        if matched:
            subjects = matched
    return json.dumps({
        "student": data["name"],
        "section": data["section"],
        "subjects": subjects,
    })


@tool
def get_exam_marks(usn: str, subject_query: str = "") -> str:
    """Get exact IA1 exam score out of 30, section average, cohort average, and pass/fail status (pass mark is 12/30) for a student."""
    student = STUDENTS.get(usn)
    if not student:
        return json.dumps({"error": "Student not found"})
    bench = SECTION_BENCHMARKS[student["section"]]
    q = (subject_query or "").strip().lower()

    results = []
    for subj, score in student["marks"].items():
        if q and q not in subj.lower():
            continue
        b = bench["subjects"][subj]
        results.append({
            "subject": subj,
            "score": score,
            "max": 30,
            "status": "Passed" if score >= 12 else "Below 12 / Failed",
            "section_avg": b["sec_avg"],
            "section_high": b["sec_high"],
            "cohort_avg": b["all_avg"],
            "cohort_high": b["all_high"],
        })

    return json.dumps({
        "student": student["name"],
        "usn": usn,
        "section": student["section"],
        "overall_percentage": student["ia1_overall_pct"],
        "total_marks": f"{student['ia1_total']} / {student['ia1_max']}",
        "vs_section_avg": f"+{student['vs_section']}% vs {student['section']} avg ({bench['section_avg_pct']}%)",
        "passed_subjects": f"{student['passed_count']} / 6",
        "subjects": results,
    })


@tool
def get_assignments(usn: str, status: str = "pending") -> str:
    """Get student's assignments filtered by status ('pending', 'completed', 'overdue', or 'all'), sorted by nearest deadline."""
    conn = get_conn()
    if status.lower() == "all":
        rows = conn.execute(
            "SELECT id, title, subject, course_code, due_date, status, completed FROM assignments WHERE usn = ? ORDER BY due_date ASC",
            (usn,),
        ).fetchall()
    elif status.lower() == "pending":
        rows = conn.execute(
            "SELECT id, title, subject, course_code, due_date, status, completed FROM assignments WHERE usn = ? AND completed = 0 ORDER BY due_date ASC",
            (usn,),
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT id, title, subject, course_code, due_date, status, completed FROM assignments WHERE usn = ? AND status = ? ORDER BY due_date ASC",
            (usn, status.lower()),
        ).fetchall()
    conn.close()
    items = [dict(r) for r in rows]
    return json.dumps({
        "usn": usn,
        "filter": status,
        "count": len(items),
        "assignments": items,
    })


@tool
def get_next_long_holiday(from_date: str = "2026-11-27", min_days: int = 3) -> str:
    """Scan the BST Academic Holiday Calendar (including weekends and Bengaluru/S-VYASA holidays) to find the next consecutive stretch of min_days or more days off."""
    stretch = get_next_long_holiday_stretch(from_date, min_days)
    if not stretch:
        return json.dumps({"message": f"No consecutive stretch of {min_days}+ holidays found in the next 90 days from {from_date}."})
    return json.dumps(stretch)


@tool
def get_timetable(section: str, day_name: str = "Monday") -> str:
    """Get exact Section A or Section B class slots, timings, and classroom for a given weekday."""
    sec_key = "Section A" if "a" in section.lower() else "Section B"
    tt = TIMETABLES[sec_key]
    day_key = day_name.strip().capitalize()
    if day_key not in tt["days"]:
        return json.dumps({"classroom": tt["classroom"], "day": day_key, "slots": [], "note": "No regular classes on weekends."})
    slots = []
    for slot_num, info in sorted(tt["days"][day_key].items()):
        slots.append({
            "slot": slot_num,
            "time": SLOT_TIMES[slot_num],
            **info,
        })
    return json.dumps({
        "section": sec_key,
        "classroom": tt["classroom"],
        "day": day_key,
        "slots": slots,
    })


@tool
def get_ia2_schedule(subject_query: str = "") -> str:
    """Get Internal Assessment 2 (IA-2) exam dates (Dec 3–9, 2026) and exact Module 3 & Module 4 syllabus coverage for any or all subjects."""
    q = (subject_query or "").strip().lower()
    exams = IA2_EXAMS
    if q and q != "all":
        matched = [e for e in IA2_EXAMS if q in e["subject"].lower() or q in e["full_title"].lower() or q in e["code"].lower()]
        if matched:
            exams = matched
    return json.dumps({"exam_window": "3rd Dec – 9th Dec 2026", "exams": exams})


@tool
def get_bst_college_info(topic: str = "all") -> str:
    """Get official Bosscoder School of Technology (BST) Bengaluru details: degree/accreditation, campus location, phone/hours, program focus, BSAT admissions, fees/scholarships, and placement outcomes."""
    t = (topic or "all").strip().lower()
    matched = {}
    if any(k in t for k in ("locat", "address", "where", "campus", "map")):
        matched["location"] = BST_COLLEGE_INFO["location"]
    if any(k in t for k in ("contact", "phone", "call", "hour", "time", "number")):
        matched["contact"] = BST_COLLEGE_INFO["contact"]
    if any(k in t for k in ("admiss", "bsat", "eligib", "pcm", "interview", "apply")):
        matched["admissions"] = BST_COLLEGE_INFO["admissions"]
    if any(k in t for k in ("fee", "cost", "tuition", "scholar", "women")):
        matched["fees_scholarships"] = BST_COLLEGE_INFO["fees_scholarships"]
    if any(k in t for k in ("place", "outcome", "package", "lpa", "salary", "job")):
        matched["outcomes"] = BST_COLLEGE_INFO["outcomes"]
    if any(k in t for k in ("program", "intern", "mentor", "project", "lab", "degree", "svyasa", "s-vyasa", "accredit", "naac", "aicte", "ugc")):
        matched["overview"] = BST_COLLEGE_INFO["overview"]
        matched["program"] = BST_COLLEGE_INFO["program"]
    if not matched:
        matched = BST_COLLEGE_INFO
    return json.dumps({"source": BST_ADMISSION_URL, "details": matched})


@tool
def search_campus_knowledge(query: str) -> str:
    """Search ChromaDB RAG over all 5 Semester 1 Syllabus PDFs (Math, Java, Web Dev, Entrepreneurship, AI Foundation), BST college info, and campus policies. Falls back to bosscoderacademy.com/school-of-technology/admission if needed."""
    hits = query_knowledge(query, n_results=4)
    return json.dumps({"query": query, "results": hits, "fallback_url": BST_ADMISSION_URL})


TOOLS = [
    get_monthly_attendance,
    get_subject_attendance,
    get_exam_marks,
    get_ia2_schedule,
    get_assignments,
    get_next_long_holiday,
    get_timetable,
    get_bst_college_info,
    search_campus_knowledge,
]


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]


def _get_llm():
    if GEMINI_API_KEY:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            return ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",
                google_api_key=GEMINI_API_KEY,
                temperature=0.1,
            ).bind_tools(TOOLS)
        except Exception:
            pass
    if GROQ_API_KEY:
        try:
            from langchain_groq import ChatGroq
            return ChatGroq(
                model="llama-3.3-70b-versatile",
                groq_api_key=GROQ_API_KEY,
                temperature=0.1,
            ).bind_tools(TOOLS)
        except Exception:
            pass
    return None


def _build_graph(llm):
    def call_model(state: AgentState):
        res = llm.invoke(state["messages"])
        return {"messages": [res]}

    def should_continue(state: AgentState):
        last = state["messages"][-1]
        if getattr(last, "tool_calls", None):
            return "tools"
        return END

    graph = StateGraph(AgentState)
    graph.add_node("agent", call_model)
    graph.add_node("tools", ToolNode(TOOLS))
    graph.set_entry_point("agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")
    return graph.compile()


def _fetch_admission_fallback(query: str) -> str | None:
    """If local tools/RAG do not have the answer, fetch concise text from BST admission page."""
    import urllib.request
    try:
        req = urllib.request.Request(BST_ADMISSION_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=4) as resp:
            html = resp.read().decode("utf-8", errors="ignore")
        text = re.sub(r"<script[^>]*>.*?</script>", " ", html, flags=re.S | re.I)
        text = re.sub(r"<style[^>]*>.*?</style>", " ", text, flags=re.S | re.I)
        text = re.sub(r"<[^>]+>", " ", text)
        text = " ".join(text.split())
        words = [w for w in re.findall(r"[a-z0-9]+", query.lower()) if len(w) > 3]
        for w in words:
            idx = text.lower().find(w)
            if idx != -1:
                snippet = text[max(0, idx - 80): idx + 220].strip()
                return f"From BST Admission page ({BST_ADMISSION_URL}): {snippet}…"
    except Exception:
        pass
    return None


def _deterministic_fallback(usn: str, section: str, message: str) -> dict:
    """Short, precise, question-only deterministic responder."""
    q = message.lower()
    tools_used = []
    parts = []
    student = STUDENTS[usn]

    if any(k in q for k in (
        "fee", "scholar", "bsat", "admiss", "eligib", "pcm", "location", "address",
        "where is bst", "contact", "phone", "number", "placement", "package", "lpa",
        "s-vyasa", "svyasa", "naac", "aicte", "ugc", "internship", "women in tech",
        "about bst", "what is bst", "b.tech", "btech"
    )):
        res = json.loads(get_bst_college_info.invoke({"topic": message}))
        tools_used.append(TOOL_PILL_LABELS["get_bst_college_info"])
        lines = [f"- **{k.replace("_", " & ").title()}:** {v}" for k, v in res["details"].items()]
        parts.append("\n".join(lines))

    elif any(k in q for k in ("ia2", "ia-2", "ia 2", "internal assessment 2", "upcoming exam", "dec exam", "exam date")):
        res = json.loads(get_ia2_schedule.invoke({"subject_query": ""}))
        tools_used.append(TOOL_PILL_LABELS["get_ia2_schedule"])
        lines = [f"**IA-2 Schedule ({res['exam_window']}):**"]
        for ex in res["exams"]:
            mods = ", ".join(m["module"] for m in ex["modules"])
            lines.append(f"- **{ex['date']} ({ex['day'][:3]})**: {ex['subject']} (`{ex['code']}`) · {mods}")
        parts.append("\n".join(lines))

    elif any(k in q for k in ("attend", "present", "absent", "75%", "skip", "aug", "sep", "oct", "nov")):
        matched_subj = next((s for s in ("java", "ai foundation", "web", "math", "entrepreneurship", "evs", "yoga", "dsa") if s in q), None)
        if any(k in q for k in ("beginning", "semester", "overall", "total", "so far", "since aug", "whole", "entire", "all class")):
            data = get_student_attendance(usn)
            tools_used.append(TOOL_PILL_LABELS["get_monthly_attendance"])
            m_lines = [f"{k[-2:]}/26: `{v['attended']}/{v['held']}` ({v['percentage']}%)" for k, v in sorted(data["months"].items())]
            parts.append(
                f"**Semester Attendance ({student['name']} · {section}):** `{data['total_attended']} / {data['total_held']}` classes (**{data['overall_percentage']}%**) from 25 Aug – 27 Nov 2026.\n"
                + " · ".join(m_lines)
            )
        elif matched_subj or "subject" in q:
            res = json.loads(get_subject_attendance.invoke({"usn": usn, "subject_query": matched_subj or "all"}))
            tools_used.append(TOOL_PILL_LABELS["get_subject_attendance"])
            lines = [f"**Subject Attendance ({student['name']}):**"]
            for sub in res["subjects"]:
                lines.append(f"- **{sub['subject']}**: `{sub['attended']}/{sub['held']}` (**{sub['percentage']}%**) — {sub['status_text']}")
            parts.append("\n".join(lines))
        else:
            month = next((m for m in ("august", "aug", "september", "sep", "october", "oct", "november", "nov") if m in q), "November")
            res = json.loads(get_monthly_attendance.invoke({"usn": usn, "month_name": month}))
            tools_used.append(TOOL_PILL_LABELS["get_monthly_attendance"])
            parts.append(f"**{res.get('month', month)}:** `{res['summary']}` ({res['days_missed']} full-day absences) · Overall: `{res['overall_semester']}`")

    elif any(k in q for k in ("mark", "ia1", "ia-1", "score", "result", "fail", "pass", "grade")):
        res = json.loads(get_exam_marks.invoke({"usn": usn, "subject_query": ""}))
        tools_used.append(TOOL_PILL_LABELS["get_exam_marks"])
        lines = [f"**IA-1 ({student['name']}):** **{res['overall_percentage']}%** (`{res['total_marks']}`)"]
        for s in res["subjects"]:
            flag = " *(Below 12)*" if s["score"] < 12 else ""
            lines.append(f"- **{s['subject']}**: `{s['score']}/30`{flag}")
        parts.append("\n".join(lines))

    elif any(k in q for k in ("assign", "homework", "deadline", "due", "pending", "task")):
        res = json.loads(get_assignments.invoke({"usn": usn, "status": "pending"}))
        tools_used.append(TOOL_PILL_LABELS["get_assignments"])
        if res["assignments"]:
            lines = [f"**Pending Assignments ({res['count']}):**"] + [
                f"- **{a['title']}** (`{a['course_code']}`) — Due `{a['due_date']}`" for a in res["assignments"]
            ]
            parts.append("\n".join(lines))
        else:
            parts.append("All assignments are completed.")

    elif any(k in q for k in ("holiday", "break", "vacation", "long weekend", "christmas", "off")):
        res = json.loads(get_next_long_holiday.invoke({"from_date": "2026-11-27", "min_days": 3}))
        tools_used.append(TOOL_PILL_LABELS["get_next_long_holiday"])
        if "start_date" in res:
            parts.append(f"**Next Long Holiday:** `{res['start_date']}` to `{res['end_date']}` (**{res['total_days']} days** — {res['occasion']})")

    elif any(k in q for k in ("timetable", "schedule", "tomorrow", "today", "monday", "tuesday", "wednesday", "thursday", "friday")):
        day = next((d.capitalize() for d in ("monday", "tuesday", "wednesday", "thursday", "friday") if d in q), "Monday")
        res = json.loads(get_timetable.invoke({"section": section, "day_name": day}))
        tools_used.append(TOOL_PILL_LABELS["get_timetable"])
        lines = [f"**{res['section']} — {res['day']}** ({res['classroom']})"] + [
            f"- `{sl['time']}`: {sl['title']} (`{sl['code']}`)" for sl in res["slots"]
        ]
        parts.append("\n".join(lines))

    else:
        CS_CONCEPTS = {
            "hashmap": "**HashMap (Java `BTBC121`):** A key-value map backed by a hash table offering **O(1)** average-time `put()`, `get()`, and `containsKey()` lookups (allows one `null` key, unordered).",
            "hashset": "**HashSet (Java `BTBC121`):** A collection of unique elements backed by a `HashMap`, giving **O(1)** average-time `add()`, `remove()`, and `contains()`.",
            "linked list": "**Linked List (Java `BTBC121` Module 4):** A linear structure of nodes (`data` + `next` pointer). Supports **O(1)** head insertion/deletion and **O(n)** search. Covered in IA-2 (9 Dec): Singly, Doubly & Circular linked lists.",
            "recursion": "**Recursion (Java `BTBC121` Module 3):** A function calling itself with a base case and recursive step using the call stack. Used in Merge Sort and Quick Sort (IA-2, 9 Dec).",
            "merge sort": "**Merge Sort (Java `BTBC121` Module 3):** Divide-and-conquer sorting algorithm with **O(n log n)** time complexity in all cases and **O(n)** auxiliary space.",
            "quick sort": "**Quick Sort (Java `BTBC121` Module 3):** Divide-and-conquer sorting around a pivot with **O(n log n)** average time and **O(log n)** stack space (**O(n²)** worst case).",
            "git": "**Git & Version Control (Web Dev `BTBC123` Module 3):** Distributed VCS tracking code changes via working directory → staging area (`git add`) → commit (`git commit`), with branches (`git branch`/`checkout`) and GitHub remotes (`git push`).",
            "bayes": "**Bayes’ Theorem (Maths `BTBC112` Module 3):** `P(A|B) = P(B|A)·P(A) / P(B)` — updates the probability of event A given evidence B. Covered in IA-2 (8 Dec).",
            "markov": "**Markov Chain (Maths `BTBC112` Module 4):** A stochastic process where the next state depends only on the current state, not prior history. Covered in IA-2 (8 Dec).",
            "reflection": "**Reflection Pattern (Agentic AI `BTBC113` Module 3):** An agentic workflow where the model critiques and refines its own output using self-evaluation or external feedback before finalizing.",
        }
        concept_hit = next((v for k, v in CS_CONCEPTS.items() if k in q), None)
        if concept_hit:
            parts.append(concept_hit)
        else:
            res = json.loads(search_campus_knowledge.invoke({"query": message}))
            tools_used.append(TOOL_PILL_LABELS["search_campus_knowledge"])
            q_words = set(w for w in re.findall(r"[a-z0-9]+", q) if len(w) > 2)
            best = None
            best_score = 0
            for r in res.get("results", []):
                txt_l = r["text"].lower()
                score = sum(1 for w in q_words if w in txt_l)
                if score > best_score:
                    best_score = score
                    best = r
            if best and best_score >= 1:
                raw = best["text"].strip()
                # Start on a clean sentence boundary if possible
                dot = raw.find(". ")
                if 0 < dot < 90:
                    raw = raw[dot + 2:].strip()
                parts.append(f"**{best['source']}:** {raw[:260].strip()}…")
            else:
                web_ans = _fetch_admission_fallback(message)
                if web_ans:
                    parts.append(web_ans)
                else:
                    parts.append(f"I don't have a direct record for that. Ask me about your **attendance, IA-1 marks, IA-2 schedule/syllabus, assignments, timetable, BST fees/admissions**, or core **Java/Maths/Web/AI** concepts.")

    return {
        "reply": "\n\n".join(parts),
        "tools_used": list(dict.fromkeys(tools_used)),
    }


def run_copilot(usn: str, message: str, history: list[dict] | None = None) -> dict:
    student = STUDENTS[usn]
    section = student["section"]
    llm = _get_llm()

    if llm is None:
        return _deterministic_fallback(usn, section, message)

    system_prompt = (
        f"You are Lexis, the academic & campus assistant for Bosscoder School of Technology (BST), Bengaluru.\n"
        f"Authenticated Student: {student['name']} | USN: {usn} | Section: {section} | Classroom: {student['classroom']}.\n"
        f"Today's date is 2026-11-27.\n"
        f"CRITICAL RULES:\n"
        f"1. ALWAYS call the provided Python tools to fetch attendance, marks, IA-2 schedule, assignments, holidays, timetable, BST college/admissions info, and syllabus facts.\n"
        f"2. Be SHORT and PRECISE. Answer ONLY what the user asked—do not add unrequested information.\n"
        f"3. NEVER guess or hallucinate any numbers, dates, fees, or marks.\n"
        f"4. If stuck on an admission/college question, refer to {BST_ADMISSION_URL}.\n"
        f"5. Always pass usn='{usn}' and section='{section}' when calling student-scoped tools."
    )

    msgs: list[BaseMessage] = [SystemMessage(content=system_prompt)]
    if history:
        for h in history[-6:]:
            if h.get("role") == "user":
                msgs.append(HumanMessage(content=h["content"]))
            elif h.get("role") == "assistant":
                msgs.append(AIMessage(content=h["content"]))
    msgs.append(HumanMessage(content=message))

    try:
        app = _build_graph(llm)
        result = app.invoke({"messages": msgs})
        out_msgs = result["messages"]
        tools_used = []
        for m in out_msgs:
            if isinstance(m, ToolMessage) and m.name in TOOL_PILL_LABELS:
                tools_used.append(TOOL_PILL_LABELS[m.name])
        final_text = out_msgs[-1].content
        if isinstance(final_text, list):
            final_text = "\n".join(str(x.get("text", x)) if isinstance(x, dict) else str(x) for x in final_text)
        return {
            "reply": str(final_text),
            "tools_used": list(dict.fromkeys(tools_used)),
        }
    except Exception:
        return _deterministic_fallback(usn, section, message)


def export_mcp_tools_schema() -> list[dict]:
    return [
        {
            "name": t.name,
            "description": t.description,
            "inputSchema": t.args_schema.model_json_schema() if t.args_schema else {},
        }
        for t in TOOLS
    ]
