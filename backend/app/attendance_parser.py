import re
import math
from datetime import date, datetime
from collections import defaultdict
import openpyxl
from .config import ATTENDANCE_XLSX
from .data_seed import STUDENTS, TIMETABLES, SUBJECT_META, CAMPUS_HOLIDAYS
from .db import save_attendance_cache

MONTH_MAP = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

GROUND_TRUTH = {
    "2392608161": {"total": (96, 171), "months": {"2026-08": (8, 12), "2026-09": (47, 61), "2026-10": (17, 44), "2026-11": (24, 54)}},
    "2392608078": {"total": (159, 171), "months": {"2026-08": (12, 12), "2026-09": (61, 61), "2026-10": (44, 44), "2026-11": (42, 54)}},
    "2392608001": {"total": (99, 171), "months": {"2026-08": (8, 12), "2026-09": (46, 61), "2026-10": (24, 44), "2026-11": (21, 54)}},
    "2392608012": {"total": (86, 171), "months": {"2026-08": (8, 12), "2026-09": (42, 61), "2026-10": (19, 44), "2026-11": (17, 54)}},
    "2392608100": {"total": (118, 171), "months": {"2026-08": (8, 12), "2026-09": (52, 61), "2026-10": (25, 44), "2026-11": (33, 54)}},
}

_ATTENDANCE_STORE: dict[str, dict] = {}


def _normalize_usn(val) -> str:
    if val is None:
        return ""
    s = str(val).strip()
    if s.endswith(".0"):
        s = s[:-2]
    return s


def _parse_session_headers(headers: list[str]) -> list[dict]:
    """
    Parse the 171 daily session column headers starting at index 7.
    Handles:
      1. Case-insensitive months (august/aug, September/sep, oct/OCT, nov/Nov)
      2. '31 august' (no class N suffix) -> Class 1 on 2026-08-31
      3. '26 august class 4' out of order -> sorted chronologically
      4. Duplicate header on 23 Sep: '23 sep class 3', '23 sep class 2', '23 sep class 3(.1)', '23 sep class 4'
         -> first '23 sep class 3' maps to slot 1, second maps to slot 3
      5. '26 oct exam 1' -> Exam/Assessment session on 2026-10-26 (slot 1)
    """
    parsed = []
    seen_23_sep_class3 = False

    for col_idx, raw in enumerate(headers):
        text = str(raw).strip()
        low = text.lower()
        # Match "<day> <month> [class|exam <slot>[.1]]"
        m = re.match(r"^(\d{1,2})\s+([a-z]+)(?:\s+(class|exam)\s+(\d+)(?:\.\d+)?)?$", low)
        if not m:
            raise ValueError(f"Unrecognized attendance header at col {col_idx}: {raw!r}")

        day_num = int(m.group(1))
        mon_str = m.group(2)
        kind = m.group(3) or "class"
        slot_num = int(m.group(4)) if m.group(4) else 1

        if mon_str not in MONTH_MAP:
            raise ValueError(f"Unknown month in header: {raw!r}")
        month_num = MONTH_MAP[mon_str]
        dt = date(2026, month_num, day_num)

        # Edge case 4: duplicate '23 sep class 3'
        if dt == date(2026, 9, 23) and slot_num == 3 and not seen_23_sep_class3:
            slot_num = 1
            seen_23_sep_class3 = True

        parsed.append(
            {
                "col_idx": col_idx,
                "raw_header": text,
                "date": dt.isoformat(),
                "month": dt.strftime("%Y-%m"),
                "weekday": dt.strftime("%A"),
                "slot": slot_num,
                "is_exam": kind == "exam",
            }
        )

    # Sort chronologically by (date, slot)
    parsed.sort(key=lambda x: (x["date"], x["slot"]))
    return parsed


def _compute_student_payload(usn: str, student: dict, sessions: list[dict], row_values: list) -> dict:
    section = student["section"]
    tt_days = TIMETABLES[section]["days"]

    daily_map: dict[str, dict] = {}
    monthly_counts: dict[str, dict] = defaultdict(lambda: {"attended": 0, "held": 0, "days_missed": 0})
    subject_counts: dict[str, dict] = defaultdict(lambda: {"attended": 0, "held": 0})

    total_attended = 0
    total_held = len(sessions)

    for sess in sessions:
        val = str(row_values[sess["col_idx"]] or "").strip().upper()
        present = val == "P"
        if present:
            total_attended += 1

        dt = sess["date"]
        mon = sess["month"]
        weekday = sess["weekday"]
        slot = sess["slot"]

        monthly_counts[mon]["held"] += 1
        if present:
            monthly_counts[mon]["attended"] += 1

        # Map slot to timetable subject
        if sess["is_exam"]:
            subj_name = "Exam / Assessment"
            slot_info = {
                "subject": subj_name,
                "title": "Internal Assessment / Exam 1",
                "code": "EXAM1",
                "type": "Exam",
                "instructor": "BST Examination Cell",
            }
        else:
            day_slots = tt_days.get(weekday, {})
            slot_info = day_slots.get(
                slot,
                {
                    "subject": "DSA Contest / Mentorship",
                    "title": f"Class {slot}",
                    "code": "GEN",
                    "type": "Session",
                    "instructor": "BST Faculty",
                },
            )
            subj_name = slot_info["subject"]

        if not sess["is_exam"]:
            subject_counts[subj_name]["held"] += 1
            if present:
                subject_counts[subj_name]["attended"] += 1

        if dt not in daily_map:
            daily_map[dt] = {
                "date": dt,
                "weekday": weekday,
                "month": mon,
                "attended": 0,
                "held": 0,
                "holiday": CAMPUS_HOLIDAYS.get(dt),
                "slots": [],
            }

        daily_map[dt]["held"] += 1
        if present:
            daily_map[dt]["attended"] += 1

        daily_map[dt]["slots"].append(
            {
                "slot": slot,
                "subject": subj_name,
                "title": slot_info["title"],
                "code": slot_info["code"],
                "type": slot_info["type"],
                "instructor": slot_info["instructor"],
                "status": "Present" if present else "Absent",
                "is_exam": sess["is_exam"],
            }
        )

    # Calculate days missed per month (a day where attended < held, or held > 0 and attended == 0)
    for dt, dinfo in daily_map.items():
        if dinfo["held"] > 0 and dinfo["attended"] == 0:
            monthly_counts[dinfo["month"]]["days_missed"] += 1

    months_summary = {}
    for mon, mc in sorted(monthly_counts.items()):
        pct = round((mc["attended"] / mc["held"]) * 100, 1) if mc["held"] else 0.0
        months_summary[mon] = {
            "month": mon,
            "attended": mc["attended"],
            "held": mc["held"],
            "percentage": pct,
            "days_missed": mc["days_missed"],
        }

    # Build subject-wise cards in consistent order
    subject_order = [
        "Java",
        "AI Foundation",
        "Web Development",
        "Mathematics",
        "Entrepreneurship",
        "EVS & Yoga",
        "DSA Contest / Mentorship",
    ]
    subjects_summary = []
    for subj in subject_order:
        sc = subject_counts.get(subj, {"attended": 0, "held": 0})
        held = sc["held"]
        att = sc["attended"]
        pct = round((att / held) * 100, 1) if held else 0.0
        meta = SUBJECT_META[subj]

        # 75% rule math
        if held == 0:
            status_text = "No classes held"
            is_safe = True
            delta = 0
        elif pct >= 75.0:
            # Max additional misses s such that att / (held + s) >= 0.75 => s = floor(att/0.75 - held)
            safe_skips = max(0, math.floor(att / 0.75 - held))
            status_text = f"Safe — can miss {safe_skips} classes" if safe_skips > 0 else "On 75% boundary — do not miss"
            is_safe = True
            delta = safe_skips
        else:
            # Min consecutive attends x such that (att + x) / (held + x) >= 0.75 => x = ceil((0.75*held - att)/0.25)
            need = max(1, math.ceil((0.75 * held - att) / 0.25))
            status_text = f"Attend next {need} classes to reach 75%"
            is_safe = False
            delta = need

        subjects_summary.append(
            {
                "subject": subj,
                "full_name": meta["full_name"],
                "code": meta["code"],
                "instructor": meta["instructor"],
                "attended": att,
                "held": held,
                "percentage": pct,
                "is_safe": is_safe,
                "status_text": status_text,
                "delta": delta,
            }
        )

    overall_pct = round((total_attended / total_held) * 100, 1) if total_held else 0.0

    return {
        "usn": usn,
        "name": student["name"],
        "section": section,
        "total_attended": total_attended,
        "total_held": total_held,
        "overall_percentage": overall_pct,
        "months": months_summary,
        "subjects": subjects_summary,
        "daily": daily_map,
    }


def load_and_verify_attendance() -> dict[str, dict]:
    global _ATTENDANCE_STORE
    wb = openpyxl.load_workbook(ATTENDANCE_XLSX, data_only=True)

    # Map section -> target USNs
    section_rows: dict[str, dict[str, list]] = {"Section A": {}, "Section B": {}}
    section_sessions: dict[str, list[dict]] = {}

    for tab_name in ("Section A", "Section B"):
        ws = wb[tab_name]
        rows = list(ws.iter_rows(values_only=True))
        header_row = list(rows[0])
        session_headers = [h for h in header_row[7:] if h is not None and str(h).strip() != ""]
        assert len(session_headers) == 171, f"Expected 171 session columns in {tab_name}, got {len(session_headers)}"
        parsed_sessions = _parse_session_headers(session_headers)
        # Adjust col_idx to full row index (+7)
        for s in parsed_sessions:
            s["col_idx"] += 7
        section_sessions[tab_name] = parsed_sessions

        for r in rows[1:]:
            usn = _normalize_usn(r[0])
            if usn in STUDENTS and STUDENTS[usn]["section"] == tab_name:
                section_rows[tab_name][usn] = list(r)

    store = {}
    for usn, student in STUDENTS.items():
        sec = student["section"]
        row_vals = section_rows[sec].get(usn)
        if row_vals is None:
            raise RuntimeError(f"Student {usn} ({student['name']}) not found in {sec} sheet!")
        payload = _compute_student_payload(usn, student, section_sessions[sec], row_vals)
        store[usn] = payload
        save_attendance_cache(usn, payload)

    # Ground-truth verification assertions
    for usn, expected in GROUND_TRUTH.items():
        actual = store[usn]
        exp_att, exp_held = expected["total"]
        assert actual["total_attended"] == exp_att and actual["total_held"] == exp_held, (
            f"Total mismatch for {usn}: got {actual['total_attended']}/{actual['total_held']}, expected {exp_att}/{exp_held}"
        )
        for mon, (m_att, m_held) in expected["months"].items():
            act_m = actual["months"][mon]
            assert act_m["attended"] == m_att and act_m["held"] == m_held, (
                f"Month {mon} mismatch for {usn}: got {act_m['attended']}/{act_m['held']}, expected {m_att}/{m_held}"
            )

    _ATTENDANCE_STORE = store
    return store


def get_student_attendance(usn: str) -> dict:
    if not _ATTENDANCE_STORE:
        load_and_verify_attendance()
    return _ATTENDANCE_STORE[usn]
