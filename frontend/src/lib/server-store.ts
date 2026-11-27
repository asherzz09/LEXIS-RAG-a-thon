import serverData from "./server-data.json";

export interface Student {
  usn: string;
  name: string;
  email: string;
  section: "Section A" | "Section B";
  classroom: string;
  marks: Record<string, number>;
  ia1_overall_pct: number;
  ia1_total: number;
  ia1_max: number;
  vs_section: number;
  passed_count: number;
}

const students: Record<string, Student> = serverData.students as any;
const emailToUsn: Record<string, string> = serverData.email_to_usn as any;
const sectionBenchmarks: Record<string, any> = serverData.section_benchmarks as any;
const timetables: Record<string, any> = serverData.timetables as any;
const slotTimes: Record<string, string> = serverData.slot_times as any;
const leadership: any[] = serverData.leadership as any;
const facultyList: any[] = serverData.faculty as any;
const campusHolidays: Record<string, string> = serverData.campus_holidays as any;
const academicCalendarEvents: any[] = serverData.academic_calendar_events as any;
const ia2Exams: any[] = serverData.ia2_exams as any;
const syllabusCourses: any[] = serverData.syllabus_courses as any;
const attendanceMap: Record<string, any> = serverData.attendance as any;
let assignmentsList: any[] = [...(serverData.assignments as any[])];

export function getStudentByUsn(usn: string): Student | null {
  return students[usn] || null;
}

export function loginStudent(email: string, password: string): Student | null {
  const cleanEmail = email.trim().toLowerCase();
  const usn = emailToUsn[cleanEmail];
  if (!usn) return null;
  if (password.trim() !== usn) return null;
  return students[usn] || null;
}

export function getAttendance(usn: string) {
  return attendanceMap[usn] || null;
}

export function getMarks(usn: string) {
  const student = students[usn];
  if (!student) return null;
  const bench = sectionBenchmarks[student.section];
  const subjects: any[] = [];
  for (const [subjName, score] of Object.entries(student.marks)) {
    const b = bench.subjects[subjName] || {
      sec_avg: 20,
      sec_high: 28,
      all_avg: 20,
      all_high: 29,
    };
    subjects.push({
      subject: subjName,
      score,
      max: 30,
      passed: score >= 12,
      sec_avg: b.sec_avg,
      sec_high: b.sec_high,
      all_avg: b.all_avg,
      all_high: b.all_high,
    });
  }
  return {
    student: {
      usn: student.usn,
      name: student.name,
      section: student.section,
      ia1_overall_pct: student.ia1_overall_pct,
      ia1_total: student.ia1_total,
      ia1_max: student.ia1_max,
      vs_section: student.vs_section,
      passed_count: student.passed_count,
    },
    section_avg_pct: bench.section_avg_pct,
    cohort_avg_pct: bench.cohort_avg_pct,
    subjects,
  };
}

export function getAssignments(usn: string) {
  return assignmentsList.filter((a) => a.usn === usn);
}

export function toggleAssignment(usn: string, id: string, completed: boolean) {
  const idx = assignmentsList.findIndex((a) => a.id === id && a.usn === usn);
  if (idx === -1) return null;
  const today = "2026-11-27";
  const item = assignmentsList[idx];
  const newStatus = completed
    ? "completed"
    : item.due_date < today
    ? "overdue"
    : "pending";
  assignmentsList[idx] = {
    ...item,
    completed: completed ? 1 : 0,
    status: newStatus,
  };
  return assignmentsList[idx];
}

export function getTimetable(usn: string) {
  const student = students[usn];
  if (!student) return null;
  const sec = student.section;
  return {
    section: sec,
    classroom: timetables[sec]?.classroom || "BST Bengaluru",
    slot_times: slotTimes,
    days: timetables[sec]?.days || {},
  };
}

export function getSyllabus() {
  return { courses: syllabusCourses };
}

export function getFaculty() {
  return { leadership, faculty: facultyList };
}

export function getHolidays() {
  return {
    holidays: campusHolidays,
    academic_calendar: academicCalendarEvents,
    next_long_holiday: {
      holiday: "Christmas Break",
      start_date: "2026-12-25",
      end_date: "2026-12-27",
      days_count: 3,
      note: "Friday (Christmas Day) followed by Saturday & Sunday weekend",
    },
  };
}

export function getIa2Schedule(usn: string) {
  const student = students[usn];
  if (!student) return null;
  const bench = sectionBenchmarks[student.section]?.subjects || {};
  const today = new Date("2026-11-27T00:00:00");
  const exams = ia2Exams.map((ex) => {
    const exDate = new Date(ex.date + "T00:00:00");
    const daysLeft = Math.round(
      (exDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    const ia1Key = ex.ia1_key;
    const ia1Score = ia1Key ? student.marks[ia1Key] : null;
    const secAvg = ia1Key && bench[ia1Key] ? bench[ia1Key].sec_avg : null;
    let priority = "normal";
    if (ia1Score !== null && ia1Score < 12) {
      priority = "critical";
    } else if (ia1Score !== null && secAvg !== null && ia1Score < secAvg) {
      priority = "high";
    }
    return {
      ...ex,
      days_left: daysLeft,
      ia1_score: ia1Score,
      ia1_sec_avg: secAvg,
      priority,
    };
  });
  return {
    student: {
      name: student.name,
      usn: student.usn,
      section: student.section,
    },
    exam_window: "3rd Dec – 9th Dec 2026",
    freezing_date: "2026-12-16",
    exams,
  };
}

export function processChatQuery(usn: string, message: string) {
  const student = students[usn];
  const query = message.toLowerCase();

  // Attendance check
  if (
    query.includes("attended") ||
    query.includes("attendance") ||
    query.includes("how many classes")
  ) {
    const att = attendanceMap[usn];
    if (att) {
      return {
        reply: `From the beginning of Semester 1 through today, you have attended **${att.total_attended} out of ${att.total_held} classes** (${att.overall_percentage}%).`,
        tools_used: ["check_full_attendance"],
      };
    }
  }

  // BST Information & Admissions
  if (
    query.includes("fee") ||
    query.includes("scholarship") ||
    query.includes("admission") ||
    query.includes("bsat") ||
    query.includes("bosscoder")
  ) {
    return {
      reply: `**Bosscoder School of Technology (BST)** Key Admissions & Academic Details:
• **Degree**: 4-year B.Tech in CS & AI awarded in collaboration with S-VYASA University (UGC-recognised, AICTE-approved, NAAC A+ accredited).
• **Admissions**: Requires Class 12 with PCM, Bosscoder Scholastic Admission Test (BSAT) in mathematics and logical reasoning, personal interview, and counselling.
• **Fees & Scholarships**: Total listed fee is around ₹18,00,000. Merit/need scholarships up to 100% are available, plus an additional 10% Women in Tech scholarship.
• **Campus**: Tower-C, Sattva Global City, Mysore Rd, Rajarajeshwari Nagar, Bengaluru.`,
      tools_used: ["bst_knowledge_base"],
    };
  }

  // IA-2 Exam Schedule
  if (query.includes("ia-2") || query.includes("ia2") || query.includes("exam")) {
    return {
      reply: `Your **IA-2 Exam Schedule** (3 Dec – 9 Dec 2026):
• **3 Dec (Wed)**: EVS (BTCH112)
• **4 Dec (Thu)**: Yoga (BTYG111)
• **7 Dec (Mon)**: Web Dev & Entrepreneurship (BTIT111)
• **8 Dec (Tue)**: Agentic AI & Discrete Mathematics (BTCS112 & BTMA111)
• **9 Dec (Wed)**: Java & Data Structures (BTCS111)
Reporting time is 15 minutes before slot times.`,
      tools_used: ["query_ia2_timetable"],
    };
  }

  // Marks
  if (query.includes("mark") || query.includes("score") || query.includes("result") || query.includes("ia-1") || query.includes("ia1")) {
    if (student) {
      const marksList = Object.entries(student.marks)
        .map(([subj, sc]) => `• **${subj}**: ${sc}/30`)
        .join("\n");
      return {
        reply: `Here are your **IA-1 Marks** (${student.name}):
${marksList}
Total: **${student.ia1_total}/${student.ia1_max}** (${student.ia1_overall_pct}%).`,
        tools_used: ["query_student_marks"],
      };
    }
  }

  // Holidays
  if (query.includes("holiday") || query.includes("break") || query.includes("christmas") || query.includes("vacation")) {
    return {
      reply: `Your next long break is the **Christmas Break**: **Dec 25 – Dec 27, 2026** (3 days: Friday Christmas Day + Saturday & Sunday weekend). Campus reopens on Monday, Dec 28.`,
      tools_used: ["query_holidays"],
    };
  }

  // Timetable
  if (query.includes("timetable") || query.includes("class") || query.includes("schedule")) {
    return {
      reply: `You are in **${student?.section || "Section A"}** located in ${student?.classroom || "Room 304, Tower-C"}. Classes run Monday through Friday from 9:00 AM to 5:00 PM across 4 slots with a lunch break at 1:00 PM.`,
      tools_used: ["query_timetable"],
    };
  }

  return {
    reply: `Hello ${student?.name || "Student"}! I am **Lexis**, your BST academic copilot. You can ask me about your overall attendance, IA-1 scores, IA-2 exam dates, pending assignments, or campus schedule.`,
    tools_used: ["bst_records"],
  };
}
