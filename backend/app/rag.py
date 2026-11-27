import os
from pathlib import Path
from pypdf import PdfReader
from .config import SYLLABUS_DIR, CHROMA_DIR
from .syllabus_data import SYLLABUS_COURSES
from .data_seed import CAMPUS_HOLIDAYS

CAMPUS_POLICIES = [
    {
        "id": "policy-attendance",
        "title": "BST Minimum Attendance Policy (75% Rule)",
        "text": (
            "Bosscoder School of Technology (BST), Bengaluru requires a minimum of 75% overall and subject-wise attendance "
            "to be eligible for end-semester examinations under S-VYASA Regulation 2026. Students falling below 75% receive "
            "an attendance warning and must attend consecutive sessions to recover above the 75% threshold."
        ),
    },
    {
        "id": "policy-ia1",
        "title": "Internal Assessment 1 (IA1) Passing Criteria",
        "text": (
            "Internal Assessment 1 (IA1) is conducted out of 30 marks per subject across 6 subjects (total 180 marks): "
            "Mathematics (BTBC112), Java (BTBC121), Web Development (BTBC123), AI Foundation (BTBC113), "
            "Entrepreneurship (BTBC111), and Environmental Science (BTCH112). The minimum pass mark is 12 out of 30 per subject. "
            "Scores below 12 are flagged as Below 12 / Failed and require remedial mentorship."
        ),
    },
    {
        "id": "policy-clubs-mentorship",
        "title": "Club Activities, DSA Contests & Mentorship Slots",
        "text": (
            "Weekly timetables include dedicated Programming/DSA Contests, Mentorship/Doubt Sessions, and Club Activities. "
            "Section A meets in Ground Floor, Classroom 5; Section B meets in Ground Floor, Classroom 6. "
            "Faculty office hours are Mon–Fri, 10 AM – 5 PM."
        ),
    },
    {
        "id": "policy-holidays",
        "title": "BST Academic Holiday Calendar 2026",
        "text": "Official BST Bengaluru / S-VYASA holidays for 2026: "
        + "; ".join(f"{d}: {name}" for d, name in sorted(CAMPUS_HOLIDAYS.items())),
    },
    {
        "id": "bst-overview-location",
        "title": "Bosscoder School of Technology (BST) Overview, Location & Contact",
        "text": (
            "Bosscoder School of Technology (BST) is a private, industry-integrated undergraduate college in Bengaluru "
            "offering a 4-year B.Tech in Computer Science & Artificial Intelligence, awarded in collaboration with S-VYASA University "
            "(UGC-recognised, AICTE-approved, NAAC A+ accredited). "
            "Location: Ground floor, Tower-C, Sattva Global City, Mysore Rd, RV Vidyaniketan, Rajarajeshwari Nagar, Bengaluru, Karnataka 560059. "
            "Contact: +91 79824 98235 | Hours: Mon–Sat, 9:00 AM – 6:00 PM."
        ),
    },
    {
        "id": "bst-program-admissions",
        "title": "BST Program Focus, Admissions & BSAT",
        "text": (
            "Program Focus: Hands-on projects, coding labs, 1:1 mentorship from working tech engineers, and a 1-year industry internship. "
            "Admissions: Requires Class 12 with PCM, followed by the online Bosscoder Scholastic Admission Test (BSAT) "
            "(mathematics and logical reasoning), a personal interview, and counselling."
        ),
    },
    {
        "id": "bst-fees-scholarships-outcomes",
        "title": "BST Fees, Scholarships & Placement Outcomes",
        "text": (
            "Scholarships & Fees: Scholarships up to 100% are available based on merit, need, and an additional 10% Women in Tech scholarship "
            "for eligible female candidates. Listed total fees around ₹18,00,000. "
            "Outcomes: Placement support is provided, though full B.Tech graduating outcomes are still maturing as a newer campus; "
            "broader Bosscoder Academy figures cite up to 91% placement rates and packages up to ₹99 LPA (placement is not guaranteed)."
        ),
    },
]

_CHROMA_COLLECTION = None
_FALLBACK_DOCS: list[dict] = []


def _chunk_text(text: str, chunk_size: int = 900, overlap: int = 120) -> list[str]:
    text = " ".join(text.split())
    chunks = []
    start = 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end])
        if end == len(text):
            break
        start = end - overlap
    return chunks


PDF_FRIENDLY_NAMES = {
    "media_1795800244563_a9a8a3ec.pdf": "Entrepreneurship & Business Communication (BTBC111)",
    "media_1795800244563_2d954e17.pdf": "Mathematics - I for Data Science (BTBC112)",
    "media_1795800244563_68eff04d.pdf": "AI Foundation - Introduction to Agents (BTBC113)",
    "media_1795800244562_a8ca9415.pdf": "Programming for Problem Solving Using Java (BTBC121)",
    "media_1795800244562_01354642.pdf": "Programming for Web Development - I (BTBC123)",
}


def _build_documents() -> list[dict]:
    docs = []
    # 1. Syllabus PDFs
    if SYLLABUS_DIR.exists():
        for pdf_path in sorted(SYLLABUS_DIR.glob("*.pdf")):
            try:
                reader = PdfReader(str(pdf_path))
                full_text = "\n".join(page.extract_text() or "" for page in reader.pages)
                friendly_src = PDF_FRIENDLY_NAMES.get(pdf_path.name, pdf_path.stem)
                for idx, chunk in enumerate(_chunk_text(full_text)):
                    docs.append(
                        {
                            "id": f"pdf-{pdf_path.stem}-{idx}",
                            "source": friendly_src,
                            "text": chunk,
                        }
                    )
            except Exception:
                pass

    # 2. Structured Syllabus Courses (ensures clean course code + module indexing)
    for course in SYLLABUS_COURSES:
        header = f"{course['code']} - {course['title']} (Instructor: {course['instructor']}, Credits: L{course['credits']['L']}-T{course['credits']['T']}-P{course['credits']['P']}-C{course['credits']['C']})"
        for mod in course["modules"]:
            docs.append(
                {
                    "id": f"course-{course['code']}-mod-{mod['module']}",
                    "source": f"{course['code']} Module {mod['module']}",
                    "text": f"{header} | Module {mod['module']} ({mod['hours']}, {mod['co']}, BT {mod['bt']}): {mod['title']}. Topics: {mod['topics']} Activity: {mod['activity']}",
                }
            )

    # 3. Campus Policies
    for pol in CAMPUS_POLICIES:
        docs.append(
            {
                "id": pol["id"],
                "source": pol["title"],
                "text": f"{pol['title']}: {pol['text']}",
            }
        )
    return docs


def init_rag():
    global _CHROMA_COLLECTION, _FALLBACK_DOCS
    docs = _build_documents()
    _FALLBACK_DOCS = docs
    try:
        import chromadb

        CHROMA_DIR.mkdir(parents=True, exist_ok=True)
        client = chromadb.PersistentClient(path=str(CHROMA_DIR))
        col = client.get_or_create_collection(name="bst_campus_knowledge")
        if col.count() == 0 and docs:
            col.add(
                ids=[d["id"] for d in docs],
                documents=[d["text"] for d in docs],
                metadatas=[{"source": d["source"]} for d in docs],
            )
        _CHROMA_COLLECTION = col
    except Exception:
        _CHROMA_COLLECTION = None


def query_knowledge(query: str, n_results: int = 4) -> list[dict]:
    if _CHROMA_COLLECTION is not None:
        try:
            res = _CHROMA_COLLECTION.query(query_texts=[query], n_results=n_results)
            out = []
            for doc, meta in zip(res["documents"][0], res["metadatas"][0]):
                out.append({"source": meta.get("source", "BST Knowledge Base"), "text": doc})
            return out
        except Exception:
            pass

    # Deterministic keyword overlap fallback
    q_words = set(w.lower() for w in query.split() if len(w) > 2)
    scored = []
    for d in _FALLBACK_DOCS:
        low = d["text"].lower()
        score = sum(1 for w in q_words if w in low)
        if score > 0:
            scored.append((score, d))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [{"source": d["source"], "text": d["text"]} for _, d in scored[:n_results]]
