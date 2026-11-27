import sqlite3
import json
from pathlib import Path
from .config import DB_PATH


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(seed_assignments_fn=None):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS assignments (
            id TEXT NOT NULL,
            usn TEXT NOT NULL,
            title TEXT NOT NULL,
            subject TEXT NOT NULL,
            course_code TEXT NOT NULL,
            description TEXT NOT NULL,
            due_date TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            completed INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (id, usn)
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS attendance_cache (
            usn TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usn TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            tools_used TEXT DEFAULT '[]',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    conn.commit()

    if seed_assignments_fn:
        cur.execute("SELECT COUNT(*) FROM assignments")
        count = cur.fetchone()[0]
        if count == 0:
            rows = seed_assignments_fn()
            cur.executemany(
                """
                INSERT INTO assignments (id, usn, title, subject, course_code, description, due_date, status, completed)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                rows,
            )
            conn.commit()

    conn.close()


def save_attendance_cache(usn: str, data: dict):
    conn = get_conn()
    conn.execute(
        "INSERT OR REPLACE INTO attendance_cache (usn, payload) VALUES (?, ?)",
        (usn, json.dumps(data)),
    )
    conn.commit()
    conn.close()
