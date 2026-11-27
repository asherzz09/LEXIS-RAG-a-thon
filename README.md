<div align="center">

<img width="75" height="70" alt="image" src="https://github.com/asherzz09/bst/blob/main/download.png" />


# 🎓 Bosscoder School of Technology

### Your entire campus. One intelligent agent — meet **Lexis**.

**An AI-powered student portal for B.Tech CSE (AI & ML), Batch 2026**
**Bosscoder School of Technology (BST), Bengaluru**

🟢 **Powered by real-time campus data**

<br/>

![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
<br/>
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python_3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
<br/>
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)
![ChromaDB](https://img.shields.io/badge/ChromaDB-FF6F00?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)

![License: MIT](https://img.shields.io/badge/License-MIT-D9C9A7?style=flat-square)
![Real-time Data](https://img.shields.io/badge/Data-Real--time-2E7D32?style=flat-square)
![Made in Bengaluru](https://img.shields.io/badge/Made_in-Bengaluru-172A46?style=flat-square)

### 🌐 [Live Demo → Open the Portal](https://frontend-cyan-mu-83.vercel.app/)

[**Features**](#features) · [**Lexis AI**](#lexis) · [**Architecture**](#architecture) · [**Login**](#login) · [**API**](#api) · [**Roadmap**](#roadmap)

</div>

---

<a id="overview"></a>

## 📖 Overview

Students at **Bosscoder School of Technology** juggle **WhatsApp groups, Excel sheets, PDFs, notice boards and portals** just to answer simple questions:

> *"What's my attendance in Data Structures?" · "How many classes can I safely skip?" · "When's the next long weekend?" · "What did I score in IA1 compared to my section?"*

**Campus Copilot** brings all of it into **one personalized portal**, with **Lexis**, an AI assistant that actually knows your data. Log in once, and every page (timetable, attendance, marks, assignments, and Lexis's context) is scoped to *you*.

> [!IMPORTANT]
> **Everything is based on real-time data.** Attendance, IA1 marks, assignments, timetables and deadlines are pulled live from official Bosscoder School of Technology records. Nothing is a mock-up, and Lexis always answers from the latest data available.

### Why it's different

| | Traditional Portals | Generic Chatbots | **BST Portal + Lexis** |
|---|:---:|:---:|:---:|
| Personalized to your USN & section | ✅ | ❌ | ✅ |
| Answers in natural language | ❌ | ✅ | ✅ |
| Real-time campus data | ⚠️ | ❌ | ✅ |
| Accurate numbers (no hallucinated attendance) | ✅ | ❌ | ✅ *deterministic tools* |
| Grounded in official syllabus & policies | ⚠️ | ❌ | ✅ *RAG over source docs* |
| Visual attendance heatmap | ❌ | ❌ | ✅ |

---

## 📸 Screenshots

<table>
  <tr>
    <th width="50%">Dashboard & Attendance Heatmap</th>
    <th width="50%">Lexis AI Assistant</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/57e42641-67b4-4720-a2b9-e6017d353e8d" alt="Dashboard" width="100%" /></td>
    <td><img src="https://github.com/user-attachments/assets/0079f0f9-cba3-480c-8f5f-dc7a485bb680" alt="Lexis AI Assistant" width="100%" /></td>
  </tr>
  <tr>
    <th>IA1 Results Portal</th>
    <th>Syllabus Viewer</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/7d007096-2523-4540-a025-c90df0308bf8" alt="IA1 Results Portal" width="100%" /></td>
    <td><img src="https://github.com/user-attachments/assets/09a495e8-2de1-4bf6-a67f-5abc99749aa8" alt="Syllabus Viewer" width="100%" /></td>
  </tr>
</table>

---

<a id="features"></a>

## ✨ Key Features

<table>
<tr>
<td width="50%" valign="top">

### 🔐 Simple Login
Sign in with just your **Email ID + USN**. One login scopes the entire portal (timetable, attendance, marks, assignments, and Lexis) to the authenticated student.

</td>
<td width="50%" valign="top">

### 📅 Attendance Heatmap Calendar
Interactive monthly calendar (**Aug – Dec 2026**) built from **real-time** BST attendance records. Click any date for **slot-by-slot Present / Absent** logs mapped to your section's timetable.

</td>
</tr>
<tr>
<td valign="top">

### 📊 Subject-Wise Attendance Cards
Live per-subject percentages against the **75% eligibility threshold**, with smart **"safe skips"** and **"classes needed"** indicators.

</td>
<td valign="top">

### 📆 Section-Aware Timetables
Auto-loads **Section A (Ground Floor, Classroom 5)** or **Section B (Classroom 6)** weekly schedules.

</td>
</tr>
<tr>
<td valign="top">

### 📝 IA1 Results Portal
Overall score, section & cohort benchmarks, subject-wise comparison bars, and automatic **< 12/30 attention flags**.

</td>
<td valign="top">

### ✅ Assignments & Deadlines
Filter by **Pending / Completed / Overdue**, live countdowns, and completion toggles **synced with Lexis**.

</td>
</tr>
<tr>
<td valign="top">

### 📚 Official Syllabus Viewer
Searchable, verbatim **S-VYASA Regulation 2026** course documents with modules, COs, activities, lecture plans and resources.

</td>
<td valign="top">

### 👥 Leadership & Faculty Directory
Profiles with office hours, ratings, and key topics for BST leadership and Semester 1 faculty.

</td>
</tr>
</table>

### 🎨 Attendance Color Legend

| Color | Hex | Meaning |
|:---:|:---:|---|
| 🟩 | `#2E7D32` | All classes attended (4/4) |
| 🟨 | `#EAB308` | 3/4 classes attended |
| 🍑 | `#FDBA8C` | 2/4 classes attended |
| 🟧 | `#EA580C` | 1/4 classes attended |
| 🟥 | `#DC2626` | 0 classes attended |
| ⬜ | — | Holiday / weekend |

---

<a id="lexis"></a>

## 🤖 Meet Lexis — Your Campus AI

**Lexis** is the AI assistant built into Campus Copilot. Open it from the **slide-over drawer** on any page or the full-page chat view. Lexis runs on **LangGraph** and follows one rule:

> **Numbers come from code. Knowledge comes from documents. The LLM only reasons and explains.**

| Question type | How Lexis answers | Example |
|---|---|---|
| 📈 Attendance | Deterministic Python tool on real-time data | *"How many classes did I miss in October?"* |
| 🧮 Marks | Deterministic Python tool on real-time data | *"How did I do in IA1 Maths vs my section?"* |
| ⏰ Assignments | Deterministic Python tool on real-time data | *"What's my nearest deadline?"* |
| 🏖 Holidays | Deterministic Python tool | *"When is the next 3+ day break?"* |
| 📚 Syllabus & policies | ChromaDB RAG retrieval | *"What topics are in Module 3 of BTBC112?"* |

Because attendance, marks and deadlines are computed by tools from **live data** rather than generated by the model, **Lexis does not invent numbers**.

---

<a id="architecture"></a>

## 🧱 Architecture

```text
┌──────────────┐        ┌────────────────────────────────────┐
│   Student    │──────▶ │         FRONTEND · Next.js         │
└──────────────┘        │  Dashboard · Results · Syllabus    │
                        │  Faculty · Lexis Chat              │
                        │  Login (Email ID + USN)            │
                        └─────────────────┬──────────────────┘
                                          │ REST API
                                          ▼
                        ┌────────────────────────────────────┐
                        │          BACKEND · FastAPI         │
                        │         REST Routes  /api/*        │
                        └─────────────────┬──────────────────┘
                                          │
                                          ▼
                        ┌────────────────────────────────────┐
                        │      LEXIS · LangGraph Agent       │◀────▶  Gemini 2.5 Flash
                        └──────────┬──────────────┬──────────┘        (reasoning)
                                   │              │
                    ┌──────────────▼───┐    ┌─────▼──────────────┐
                    │ Deterministic    │    │   RAG Retriever    │
                    │ Python Tools     │    │   (LangChain)      │
                    └───┬──────────┬───┘    └─────────┬──────────┘
                        │          │                  │
                        ▼          ▼                  ▼
                    ┌────────┐ ┌──────────────┐ ┌──────────────┐
                    │ SQLite │ │ Attendance   │ │  ChromaDB    │
                    │        │ │ .xlsx        │ │  Syllabus &  │
                    │        │ │ (Pandas)     │ │  Policies    │
                    └────────┘ └──────────────┘ └──────────────┘
```

> All data sources above are read in **real time**, so every page and every Lexis answer reflects the latest records.

### How Lexis answers a question

| Step | What happens | Example |
|:---:|---|---|
| 1 | Student asks a question in the Lexis chat | *"Can I skip tomorrow's DSA class?"* |
| 2 | Next.js sends the message with the student's session (USN, section) to `POST /api/chat` | `{ usn, message }` |
| 3 | The LangGraph agent asks Gemini which tool to use | → `get_subject_attendance(usn, "DSA")` |
| 4 | The tool reads **real-time** attendance data | `31 / 38 attended (81.6%)` |
| 5 | Gemini turns the tool result into a clear answer | *"Yes, you'd stay at 79.5%, above the 75% limit."* |
| 6 | The answer appears in the chat | ✅ |

---


## 🔧 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js (App Router) · React · TypeScript · Tailwind CSS |
| **Backend** | Python · FastAPI · SQLite · Pandas · OpenPyXL |
| **AI Agent (Lexis)** | LangGraph — stateful agent with deterministic tool calling |
| **RAG** | LangChain · ChromaDB (persistent local vector store) |
| **LLM** | Google Gemini `gemini-2.5-flash` via `langchain-google-genai` (free tier) |
| **Auth** | Email ID + USN login |

---

## 📁 Project Structure

```plaintext
campus-copilot/
├── frontend/
│   ├── public/
│   │   └── images/                 # BST logo & leadership/faculty portraits
│   ├── src/
│   │   ├── app/                    # App Router pages: dashboard, results, syllabus, faculty, copilot (Lexis)
│   │   ├── components/             # AttendanceCalendar, SubjectCards, CopilotDrawer (Lexis), ...
│   │   └── lib/                    # API client & auth helpers
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI entry point & REST routes
│   │   ├── agent.py                # Lexis: LangGraph agent & deterministic tools
│   │   ├── rag.py                  # ChromaDB syllabus & policy indexer
│   │   └── attendance_parser.py    # Attendance data parser
│   ├── data/
│   │   ├── attendance-batch2026-2026-08-19.xlsx
│   │   └── syllabus/               # Official Semester 1 PDF documents
│   └── requirements.txt
├── docs/
│   └── screenshots/                # README images
├── LICENSE
└── README.md
```

---

<a id="login"></a>

## 🔑 Login Credentials

The portal is live, so there is nothing to install. Sign in with just **two credentials**:

| Field | What to enter |
|---|---|
| 📧 **Email ID** | Your registered Gmail address |
| 🆔 **USN** | Your University Seat Number (used as the password) |

**Steps to log in:**

1. Open the **[live portal](https://frontend-cyan-mu-83.vercel.app/)**
2. Enter your **Email ID**
3. Enter your **USN** in the password field
4. Click **Login**. The portal loads your section, timetable, real-time attendance, marks and assignments automatically.

### ✅ Working Test Accounts

These accounts are active and can be used to explore the portal:

| # | Email ID | USN |
|:---:|---|---|
| 1 | `shatri2009@gmail.com` | `2392608100` |
| 2 | `yashkhemnani523@gmail.com` | `2392608012` |
| 3 | `shuklamarsh@gmail.com` | `2392608078` |
| 4 | `yashrajgurejani@gmail.com` | `2392608161` |
| 5 | `chaudharyayush9315@gmail.com` | `2392608001` |

---

<a id="api"></a>

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
|:---:|---|---|
| `POST` | `/api/auth/login` | Authenticate via Email ID + USN |
| `GET` | `/api/attendance/{usn}` | Real-time daily logs, monthly totals, subject-wise % |
| `GET` | `/api/marks/{usn}` | IA1 marks with section & cohort benchmarks |
| `GET` `POST` | `/api/assignments/{usn}` | Fetch or toggle assignment completion |
| `GET` | `/api/timetable/{section}` | Section A / B weekly schedule |
| `GET` | `/api/syllabus` | Full Semester 1 S-VYASA Regulation 2026 curriculum |
| `GET` | `/api/faculty` | Leadership & Semester 1 faculty directory |
| `POST` | `/api/chat` | Chat with Lexis (LangGraph tool calling + RAG) |

---

## 🧰 Troubleshooting

<details>
<summary><b>Login fails with correct Email ID + USN</b></summary>

Check for extra spaces, and make sure the Email ID is entered in lowercase exactly as listed.
</details>

<details>
<summary><b>The site is slow to load the first time</b></summary>

Give it a few seconds on the first visit while the server starts up, then refresh.
</details>

---

<a id="roadmap"></a>

## 🧭 Roadmap

- [x] Real-time attendance heatmap calendar
- [x] Subject-wise attendance with safe-skip calculator
- [x] IA1 results portal with benchmarks
- [x] Lexis AI assistant with tools + RAG
- [ ] IA2 & semester-end results
- [ ] Push / email reminders for deadlines
- [ ] Mobile-first PWA
- [ ] Admin dashboard for faculty uploads
- [ ] Multi-semester support

---

## 🏫 Built For

<div align="center">

**Bosscoder School of Technology (BST), Bengaluru**
B.Tech in Computer Science & Engineering (AI & ML) · Batch 2026

*Leadership:* Manish Garg (Director) · Rajat Garg (Co-Director)
*Semester 1 Faculty:* Ankur Raj · Pavitra Lalwani · Nishkarsh Saxena · Manish Garg

</div>

---

## 👥 Team Members

| # | Name |
|:---:|---|
| 1 | Arsh Shukla |
| 2 | Yashraj Gurejani |
| 3 | Ayush Chaudhary |
| 4 | Shaurya Tripathi |
| 5 | Yash Khemnani |

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

<div align="center">

<br/>

**Campus Copilot · Lexis AI · Bosscoder School of Technology**

<sub>Made with ☕ and a lot of attendance anxiety in Bengaluru.</sub>

</div>
