from datetime import date, timedelta

STUDENTS = {
    "2392608161": {
        "usn": "2392608161",
        "name": "Yashraj Gurejani",
        "email": "yashrajgurejani@gmail.com",
        "section": "Section A",
        "classroom": "Ground Floor, Classroom 5",
        "ia1_overall_pct": 89,
        "ia1_total": 159.5,
        "ia1_max": 180,
        "vs_section": 14,
        "passed_count": 6,
        "marks": {
            "Mathematics": 29.0,
            "Java": 27.0,
            "Web Development": 27.5,
            "AI Foundation": 17.0,
            "Entrepreneurship": 29.0,
            "EVS": 30.0,
        },
    },
    "2392608078": {
        "usn": "2392608078",
        "name": "Arsh Shukla",
        "email": "shuklamarsh@gmail.com",
        "section": "Section A",
        "classroom": "Ground Floor, Classroom 5",
        "ia1_overall_pct": 93,
        "ia1_total": 167.0,
        "ia1_max": 180,
        "vs_section": 18,
        "passed_count": 6,
        "marks": {
            "Mathematics": 30.0,
            "Java": 27.0,
            "Web Development": 28.0,
            "AI Foundation": 22.0,
            "Entrepreneurship": 30.0,
            "EVS": 30.0,
        },
    },
    "2392608001": {
        "usn": "2392608001",
        "name": "Ayush Chaudhary",
        "email": "chaudharyayush9315@gmail.com",
        "section": "Section A",
        "classroom": "Ground Floor, Classroom 5",
        "ia1_overall_pct": 92,
        "ia1_total": 165.0,
        "ia1_max": 180,
        "vs_section": 17,
        "passed_count": 6,
        "marks": {
            "Mathematics": 30.0,
            "Java": 27.0,
            "Web Development": 28.0,
            "AI Foundation": 20.0,
            "Entrepreneurship": 30.0,
            "EVS": 30.0,
        },
    },
    "2392608012": {
        "usn": "2392608012",
        "name": "Yash Amit Khemnani",
        "email": "yashkhemnani523@gmail.com",
        "section": "Section A",
        "classroom": "Ground Floor, Classroom 5",
        "ia1_overall_pct": 85,
        "ia1_total": 153.5,
        "ia1_max": 180,
        "vs_section": 10,
        "passed_count": 5,
        "marks": {
            "Mathematics": 28.5,
            "Java": 25.0,
            "Web Development": 28.5,
            "AI Foundation": 11.5,
            "Entrepreneurship": 30.0,
            "EVS": 30.0,
        },
    },
    "2392608100": {
        "usn": "2392608100",
        "name": "Shaurya Tripathi",
        "email": "shatri2009@gmail.com",
        "section": "Section B",
        "classroom": "Ground Floor, Classroom 6",
        "ia1_overall_pct": 79,
        "ia1_total": 142.0,
        "ia1_max": 180,
        "vs_section": 9,
        "passed_count": 5,
        "marks": {
            "Mathematics": 30.0,
            "Java": 16.0,
            "Web Development": 26.0,
            "AI Foundation": 11.0,
            "Entrepreneurship": 29.0,
            "EVS": 30.0,
        },
    },
}

EMAIL_TO_USN = {s["email"].lower(): usn for usn, s in STUDENTS.items()}

SECTION_BENCHMARKS = {
    "Section A": {
        "section_avg_pct": 75,
        "cohort_avg_pct": 71,
        "subjects": {
            "Mathematics": {"sec_avg": 22.84, "sec_high": 30, "all_avg": 20.75, "all_high": 30},
            "Java": {"sec_avg": 18.11, "sec_high": 30, "all_avg": 16.23, "all_high": 30},
            "Web Development": {"sec_avg": 23.66, "sec_high": 30, "all_avg": 22.15, "all_high": 30},
            "AI Foundation": {"sec_avg": 14.01, "sec_high": 30, "all_avg": 13.30, "all_high": 30},
            "Entrepreneurship": {"sec_avg": 26.05, "sec_high": 30, "all_avg": 25.00, "all_high": 30},
            "EVS": {"sec_avg": 29.71, "sec_high": 30, "all_avg": 29.59, "all_high": 30},
        },
    },
    "Section B": {
        "section_avg_pct": 70,
        "cohort_avg_pct": 71,
        "subjects": {
            "Mathematics": {"sec_avg": 19.91, "sec_high": 30, "all_avg": 20.75, "all_high": 30},
            "Java": {"sec_avg": 16.00, "sec_high": 30, "all_avg": 16.23, "all_high": 30},
            "Web Development": {"sec_avg": 22.55, "sec_high": 30, "all_avg": 22.15, "all_high": 30},
            "AI Foundation": {"sec_avg": 13.18, "sec_high": 29, "all_avg": 13.30, "all_high": 30},
            "Entrepreneurship": {"sec_avg": 24.94, "sec_high": 30, "all_avg": 25.00, "all_high": 30},
            "EVS": {"sec_avg": 29.40, "sec_high": 30, "all_avg": 29.59, "all_high": 30},
        },
    },
}

SLOT_TIMES = {
    1: "9:00 – 10:50",
    2: "11:00 – 1:00",
    3: "2:00 – 3:20",
    4: "3:30 – 5:00",
}

TIMETABLES = {
    "Section A": {
        "classroom": "Ground Floor, Classroom 5",
        "days": {
            "Monday": {
                1: {"subject": "Java", "title": "Programming for Problem Solving Using Java", "code": "BTBC121", "type": "Lecture", "instructor": "Ankur Raj"},
                2: {"subject": "AI Foundation", "title": "AI Foundation - Introduction to Agents", "code": "BTBC113", "type": "Lecture", "instructor": "Pavitra Lalwani"},
                3: {"subject": "Java", "title": "Programming for Problem Solving using Java", "code": "BTBC122", "type": "Laboratory", "instructor": "Ankur Raj"},
                4: {"subject": "Web Development", "title": "Programming for Web Development - I", "code": "BTBC123", "type": "Lecture/Laboratory", "instructor": "Pavitra Lalwani"},
            },
            "Tuesday": {
                1: {"subject": "Mathematics", "title": "Mathematics - I for Data Science", "code": "BTBC112", "type": "Lecture/Tutorial", "instructor": "Nishkarsh Saxena"},
                2: {"subject": "DSA Contest / Mentorship", "title": "Programming/DSA Contest", "code": "DSA", "type": "Contest", "instructor": "Ankur Raj"},
                3: {"subject": "Entrepreneurship", "title": "Entrepreneurship and Business Communication", "code": "BTBC111", "type": "Lecture", "instructor": "Manish Garg"},
                4: {"subject": "Entrepreneurship", "title": "Entrepreneurship and Business Communication", "code": "BTBC111", "type": "Practical", "instructor": "Manish Garg"},
            },
            "Wednesday": {
                1: {"subject": "Java", "title": "Programming for Problem Solving Using Java", "code": "BTBC121", "type": "Lecture", "instructor": "Ankur Raj"},
                2: {"subject": "AI Foundation", "title": "AI Foundation - Introduction to Agents", "code": "BTBC113", "type": "Lecture", "instructor": "Pavitra Lalwani"},
                3: {"subject": "Java", "title": "Programming for Problem Solving using Java", "code": "BTBC122", "type": "Laboratory", "instructor": "Ankur Raj"},
                4: {"subject": "Web Development", "title": "Programming for Web Development - I", "code": "BTBC123", "type": "Lecture/Laboratory", "instructor": "Pavitra Lalwani"},
            },
            "Thursday": {
                1: {"subject": "Mathematics", "title": "Mathematics - I for Data Science", "code": "BTBC112", "type": "Lecture/Tutorial", "instructor": "Nishkarsh Saxena"},
                2: {"subject": "DSA Contest / Mentorship", "title": "Programming/DSA Contest", "code": "DSA", "type": "Contest", "instructor": "Ankur Raj"},
                3: {"subject": "EVS & Yoga", "title": "Environmental Science & Foundations of Yoga", "code": "BTCH112 / YOGA102", "type": "Lecture", "instructor": "S-VYASA Faculty"},
                4: {"subject": "DSA Contest / Mentorship", "title": "Club Activities / Doubt Session", "code": "CLUB", "type": "Activity", "instructor": "Faculty Mentors"},
            },
            "Friday": {
                1: {"subject": "EVS & Yoga", "title": "Foundations of Yoga", "code": "YOGA102", "type": "Practical", "instructor": "S-VYASA Faculty"},
                2: {"subject": "DSA Contest / Mentorship", "title": "Mentorship / Doubt Session", "code": "MENTOR", "type": "Mentorship", "instructor": "Faculty Mentors"},
                3: {"subject": "EVS & Yoga", "title": "Mentorship & Environmental Science", "code": "BTCH112", "type": "Lecture", "instructor": "S-VYASA Faculty"},
                4: {"subject": "DSA Contest / Mentorship", "title": "Club Activities", "code": "CLUB", "type": "Activity", "instructor": "Faculty Mentors"},
            },
        },
    },
    "Section B": {
        "classroom": "Ground Floor, Classroom 6",
        "days": {
            "Monday": {
                1: {"subject": "AI Foundation", "title": "AI Foundation - Introduction to Agents", "code": "BTBC113", "type": "Lecture", "instructor": "Pavitra Lalwani"},
                2: {"subject": "Java", "title": "Programming for Problem Solving Using Java", "code": "BTBC121", "type": "Lecture", "instructor": "Ankur Raj"},
                3: {"subject": "Web Development", "title": "Programming for Web Development - I", "code": "BTBC123", "type": "Lecture/Laboratory", "instructor": "Pavitra Lalwani"},
                4: {"subject": "Java", "title": "Programming for Problem Solving using Java", "code": "BTBC122", "type": "Laboratory", "instructor": "Ankur Raj"},
            },
            "Tuesday": {
                1: {"subject": "DSA Contest / Mentorship", "title": "Programming/DSA Contest", "code": "DSA", "type": "Contest", "instructor": "Ankur Raj"},
                2: {"subject": "Mathematics", "title": "Mathematics - I for Data Science", "code": "BTBC112", "type": "Lecture/Tutorial", "instructor": "Nishkarsh Saxena"},
                3: {"subject": "Entrepreneurship", "title": "Entrepreneurship and Business Communication", "code": "BTBC111", "type": "Lecture", "instructor": "Manish Garg"},
                4: {"subject": "Entrepreneurship", "title": "Entrepreneurship and Business Communication", "code": "BTBC111", "type": "Practical", "instructor": "Manish Garg"},
            },
            "Wednesday": {
                1: {"subject": "DSA Contest / Mentorship", "title": "Mentorship / Doubt Session", "code": "MENTOR", "type": "Mentorship", "instructor": "Faculty Mentors"},
                2: {"subject": "EVS & Yoga", "title": "Foundations of Yoga", "code": "YOGA102", "type": "Practical", "instructor": "S-VYASA Faculty"},
                3: {"subject": "EVS & Yoga", "title": "Environmental Science & Mentorship", "code": "BTCH112", "type": "Lecture", "instructor": "S-VYASA Faculty"},
                4: {"subject": "DSA Contest / Mentorship", "title": "Club Activities", "code": "CLUB", "type": "Activity", "instructor": "Faculty Mentors"},
            },
            "Thursday": {
                1: {"subject": "DSA Contest / Mentorship", "title": "Programming/DSA Contest", "code": "DSA", "type": "Contest", "instructor": "Ankur Raj"},
                2: {"subject": "Mathematics", "title": "Mathematics - I for Data Science", "code": "BTBC112", "type": "Lecture/Tutorial", "instructor": "Nishkarsh Saxena"},
                3: {"subject": "EVS & Yoga", "title": "Foundations of Yoga & Environmental Science", "code": "YOGA102 / BTCH112", "type": "Lecture", "instructor": "S-VYASA Faculty"},
                4: {"subject": "DSA Contest / Mentorship", "title": "Club Activities / Doubt Session", "code": "CLUB", "type": "Activity", "instructor": "Faculty Mentors"},
            },
            "Friday": {
                1: {"subject": "AI Foundation", "title": "AI Foundation - Introduction to Agents", "code": "BTBC113", "type": "Lecture", "instructor": "Pavitra Lalwani"},
                2: {"subject": "Java", "title": "Programming for Problem Solving Using Java", "code": "BTBC121", "type": "Lecture", "instructor": "Ankur Raj"},
                3: {"subject": "Web Development", "title": "Programming for Web Development - I", "code": "BTBC123", "type": "Lecture/Laboratory", "instructor": "Pavitra Lalwani"},
                4: {"subject": "Java", "title": "Programming for Problem Solving using Java", "code": "BTBC122", "type": "Laboratory", "instructor": "Ankur Raj"},
            },
        },
    },
}

SUBJECT_META = {
    "Java": {"code": "BTBC121 / BTBC122", "instructor": "Ankur Raj", "full_name": "Programming for Problem Solving Using Java"},
    "AI Foundation": {"code": "BTBC113", "instructor": "Pavitra Lalwani", "full_name": "AI Foundation - Introduction to Agents"},
    "Web Development": {"code": "BTBC123", "instructor": "Pavitra Lalwani", "full_name": "Programming for Web Development - I"},
    "Mathematics": {"code": "BTBC112", "instructor": "Nishkarsh Saxena", "full_name": "Mathematics - I for Data Science"},
    "Entrepreneurship": {"code": "BTBC111", "instructor": "Manish Garg", "full_name": "Entrepreneurship & Business Communication"},
    "EVS & Yoga": {"code": "BTCH112 / YOGA102", "instructor": "S-VYASA Faculty", "full_name": "Environmental Science & Foundations of Yoga"},
    "DSA Contest / Mentorship": {"code": "DSA / MENTOR", "instructor": "Ankur Raj & Mentors", "full_name": "DSA Contest, Mentorship & Club Activities"},
}

LEADERSHIP = [
    {
        "name": "Manish Garg",
        "role": "Director, Bosscoder School of Technology",
        "credentials": "Ex-Samsung · IIT Dhanbad",
        "photo": "/images/manish-garg.jpg",
        "teaches": "Entrepreneurship & Business Communication (BTBC111)",
        "bio": "Leads academic vision and industry-aligned engineering curriculum at Bosscoder School of Technology, Bengaluru, mentoring students in entrepreneurial thinking and executive communication.",
    },
    {
        "name": "Rajat Garg",
        "role": "Co-Director, Bosscoder School of Technology",
        "credentials": "Co-Founder & Academic Leadership",
        "photo": "/images/rajat-garg.jpg",
        "teaches": "Academic Strategy & Student Mentorship",
        "bio": "Oversees campus operations, placement readiness, and student mentorship programs across Bosscoder School of Technology, Bengaluru.",
    },
]

FACULTY = [
    {
        "name": "Ankur Raj",
        "role": "Java & DSA Faculty",
        "codes": "BTBC121 / BTBC122",
        "bio": "SDE @ Bosscoder School of Technology · Ex Amazon · NIT Delhi",
        "rating": 4.9,
        "status": "Available",
        "hours": "Mon – Fri, 10 AM – 5 PM",
        "photo": "/images/ankur-raj.jpg",
        "about": "Build a strong foundation in Java programming and problem-solving through core concepts like variables, loops, arrays, functions, OOP, exception handling, and data structures. Develop practical coding skills to design efficient algorithms and solve real-world programming challenges.",
        "topics": ["Variables", "Loops", "Arrays", "Functions", "OOP", "Inheritance", "Exception Handling", "Collections", "File Handling", "Multi-threading"],
    },
    {
        "name": "Pavitra Lalwani",
        "role": "Agentic AI & Web Development Faculty",
        "codes": "BTBC113 / BTBC123",
        "bio": "Bosscoder Academy",
        "rating": 4.8,
        "status": "Available",
        "hours": "Mon – Fri, 10 AM – 5 PM",
        "photo": "/images/pavitra-lalwani.png",
        "about": "Learn to build real, responsive websites from scratch using HTML, CSS, and JavaScript—from understanding how browsers work to creating interactive web pages and deploying a live portfolio site—alongside designing modern Agentic AI workflows.",
        "topics": ["HTML5", "CSS3", "Flexbox", "CSS Grid", "JavaScript", "DOM Manipulation", "Events", "Responsive Design", "Forms", "GitHub Pages", "Agentic AI"],
    },
    {
        "name": "Nishkarsh Saxena",
        "role": "Mathematics Faculty",
        "codes": "BTBC112",
        "bio": "SDE @ Bosscoder Academy · Ex Bolt.Earth · Dr. APJ Abdul Kalam Technical University",
        "rating": 4.8,
        "status": "Available",
        "hours": "Mon – Fri, 10 AM – 5 PM",
        "photo": None,
        "initials": "NS",
        "about": "Build the mathematical foundation that powers machine learning, data analysis, and AI systems through linear algebra, calculus, probability, and statistics. Every concept is applied directly to real data problems with hands-on implementation.",
        "topics": ["Vectors & Matrices", "Linear Transformations", "Eigenvalues", "Differentiation", "Partial Derivatives", "Gradient Descent", "Probability", "Bayes Theorem", "Distributions", "Hypothesis Testing"],
    },
    {
        "name": "Manish Garg",
        "role": "Entrepreneurship & Business Communication Faculty",
        "codes": "BTBC111",
        "bio": "Director @ BST · Ex Samsung · IIT Dhanbad",
        "rating": 4.6,
        "status": "Available",
        "hours": "Mon – Fri, 10 AM – 5 PM",
        "photo": "/images/manish-garg.jpg",
        "about": "Develop professional communication skills and entrepreneurial thinking to thrive in real business environments. Learn to write, present, and pitch ideas effectively while understanding how businesses are built and sustained.",
        "topics": ["Business Models", "Email Writing", "Pitch Decks", "Startup Ecosystem", "Presentation Skills", "Case Studies", "Negotiation", "Leadership", "Business Plans", "Professional Writing"],
    },
]

# BST x S-VYASA Official Academic Calendar 2026-27 Holidays
CAMPUS_HOLIDAYS = {
    "2026-09-14": "Government Holiday - Ganesh Chaturthi",
    "2026-10-02": "Government Holiday - Gandhi Jayanthi",
    "2026-10-20": "Government Holiday - Mahanavami & Ayudha Pooja",
    "2026-10-21": "Government Holiday - Vijayadashami",
    "2026-11-10": "Government Holiday - Balipadyami / Deepavali",
    "2026-12-25": "Government Holiday - Christmas Day",
    "2027-01-01": "Commemoration Day - Kalpatharu Day",
    "2027-01-15": "Government Holiday - Makar Sankranti",
    "2027-01-26": "Government Holiday - Republic Day",
    "2027-03-26": "Government Holiday - Good Friday",
    "2027-04-08": "Government Holiday - Ugadi",
    "2027-04-14": "Government Holiday - Ambedkar Jayanthi",
    "2027-05-01": "Government Holiday - May Day",
}

ACADEMIC_CALENDAR_EVENTS = [
    # Odd Semester (2026-27)
    {"semester": "Odd", "activity": "Commencement of Odd Semester (BST)", "duration": "1st Week August 2026", "date": "2026-08-03", "date_label": "3rd August 2026", "category": "academic"},
    {"semester": "Odd", "activity": "Government Holiday - Ganesh Chaturthi", "duration": "1 day", "date": "2026-09-14", "date_label": "14th September 2026", "category": "holiday"},
    {"semester": "Odd", "activity": "Freezing of Marks CIA - 1", "duration": "4 weeks from commencement", "date": "2026-09-28", "date_label": "28th September 2026", "category": "assessment"},
    {"semester": "Odd", "activity": "Government Holiday - Gandhi Jayanthi", "duration": "1 day", "date": "2026-10-02", "date_label": "2nd October 2026", "category": "holiday"},
    {"semester": "Odd", "activity": "Class Committee Meeting - 1", "duration": "2nd week October 2026", "date": "2026-10-13", "date_label": "13th October 2026", "category": "academic"},
    {"semester": "Odd", "activity": "Government Holiday - Mahanavami & Ayudha Pooja", "duration": "1 day", "date": "2026-10-20", "date_label": "20th October 2026", "category": "holiday"},
    {"semester": "Odd", "activity": "Government Holiday - Vijayadashami", "duration": "1 day", "date": "2026-10-21", "date_label": "21st October 2026", "category": "holiday"},
    {"semester": "Odd", "activity": "Internal Assessment - 1", "duration": "4th Week October 2026", "date": "2026-10-26", "date_label": "26th October 2026", "category": "exam"},
    {"semester": "Odd", "activity": "Freezing of Marks IA - 1", "duration": "5 working days", "date": "2026-11-04", "date_label": "4th November 2026", "category": "assessment"},
    {"semester": "Odd", "activity": "Parent Teacher Meeting (only for UG)", "duration": "1st Week of November", "date": "2026-11-06", "date_label": "6th November 2026", "category": "academic"},
    {"semester": "Odd", "activity": "Government Holiday - Balipadyami / Deepavali", "duration": "1 day", "date": "2026-11-10", "date_label": "10th November 2026", "category": "holiday"},
    {"semester": "Odd", "activity": "Freezing of Marks CIA - 2", "duration": "10 weeks from commencement", "date": "2026-11-17", "date_label": "17th November 2026", "category": "assessment"},
    {"semester": "Odd", "activity": "Class Committee Meeting - 2", "duration": "3rd Week November 2026", "date": "2026-11-20", "date_label": "20th November 2026", "category": "academic"},
    {"semester": "Odd", "activity": "Internal Assessment - 2 (Dec 3 – Dec 9)", "duration": "1st–2nd Week December 2026", "date": "2026-12-03", "date_label": "3rd – 9th December 2026", "category": "exam"},
    {"semester": "Odd", "activity": "Freezing of Marks IA - 2", "duration": "5 working days", "date": "2026-12-16", "date_label": "16th December 2026", "category": "assessment"},
    {"semester": "Odd", "activity": "Government Holiday - Christmas Day", "duration": "1 day", "date": "2026-12-25", "date_label": "25th December 2026", "category": "holiday"},
    {"semester": "Odd", "activity": "Commemoration Day - Kalpatharu Day", "duration": "1 day", "date": "2027-01-01", "date_label": "1st January 2027", "category": "holiday"},
    {"semester": "Odd", "activity": "Freezing of Marks CIA - 3/P", "duration": "16 weeks from commencement", "date": "2027-01-05", "date_label": "5th January 2027", "category": "assessment"},
    {"semester": "Odd", "activity": "Semester End Practical Exams", "duration": "2nd Week January 2027", "date": "2027-01-11", "date_label": "11th – 14th January 2027", "category": "exam"},
    {"semester": "Odd", "activity": "Convocation", "duration": "2nd Week of January", "date": "2027-01-12", "date_label": "12th January 2027", "category": "academic"},
    {"semester": "Odd", "activity": "Government Holiday - Makar Sankranti", "duration": "1 day", "date": "2027-01-15", "date_label": "15th January 2027", "category": "holiday"},
    {"semester": "Odd", "activity": "Announcement of Consolidated IA + CIA Marks", "duration": "3rd Week of January 2027", "date": "2027-01-18", "date_label": "18th January 2027", "category": "assessment"},
    {"semester": "Odd", "activity": "Freezing of SEE Practical Marks", "duration": "3rd Week of January 2027", "date": "2027-01-20", "date_label": "20th January 2027", "category": "assessment"},
    {"semester": "Odd", "activity": "Government Holiday - Republic Day", "duration": "1 day", "date": "2027-01-26", "date_label": "26th January 2027", "category": "holiday"},
    {"semester": "Odd", "activity": "Commencement of Semester End Examination - Jan 2027", "duration": "Last Week of January 2027", "date": "2027-01-27", "date_label": "27th January 2027 (tentative)", "category": "exam"},
    # Even Semester (2027)
    {"semester": "Even", "activity": "Commencement of Even Semester", "duration": "4th week of February 2027", "date": "2027-02-19", "date_label": "19th February 2027", "category": "academic"},
    {"semester": "Even", "activity": "Government Holiday - Good Friday", "duration": "1 day", "date": "2027-03-26", "date_label": "26th March 2027", "category": "holiday"},
    {"semester": "Even", "activity": "Internal Assessment - 1 (Even Sem)", "duration": "2nd Week April 2027", "date": "2027-04-05", "date_label": "5th – 7th April 2027", "category": "exam"},
    {"semester": "Even", "activity": "Government Holiday - Ugadi", "duration": "1 day", "date": "2027-04-08", "date_label": "8th April 2027", "category": "holiday"},
    {"semester": "Even", "activity": "Government Holiday - Ambedkar Jayanthi", "duration": "1 day", "date": "2027-04-14", "date_label": "14th April 2027", "category": "holiday"},
    {"semester": "Even", "activity": "Government Holiday - May Day", "duration": "1 day", "date": "2027-05-01", "date_label": "1st May 2027", "category": "holiday"},
    {"semester": "Even", "activity": "Internal Assessment - 2 (Even Sem)", "duration": "2nd week June 2027", "date": "2027-06-07", "date_label": "7th – 9th June 2027", "category": "exam"},
    {"semester": "Even", "activity": "International Day of Yoga", "duration": "4th Week June 2027", "date": "2027-06-21", "date_label": "21st June 2027", "category": "academic"},
    {"semester": "Even", "activity": "Commencement of Semester End Examination - July 2027", "duration": "July 2027", "date": "2027-07-07", "date_label": "7th July 2027 (tentative)", "category": "exam"},
]

IA2_EXAMS = [
    {
        "id": "ia2-evs",
        "date": "2026-12-03",
        "day": "Thursday",
        "subject": "EVS",
        "full_title": "Environmental Science",
        "code": "BTCH112",
        "instructor": "S-VYASA Faculty",
        "ia1_key": "EVS",
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3 & 4",
                "title": "Environmental Pollution, Biodiversity & Sustainability",
                "topics": "Air, water, soil & noise pollution control; solid waste management; biodiversity conservation; climate change & campus sustainability practices.",
            }
        ],
    },
    {
        "id": "ia2-yoga",
        "date": "2026-12-04",
        "day": "Friday",
        "subject": "Yoga",
        "full_title": "Foundations of Yoga",
        "code": "YOGA102",
        "instructor": "S-VYASA Faculty",
        "ia1_key": None,
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3 & 4",
                "title": "Asanas, Pranayama & Holistic Wellness",
                "topics": "Core yogic postures (asanas), pranayama breathing techniques, meditation & stress management principles under S-VYASA curriculum.",
            }
        ],
    },
    {
        "id": "ia2-webdev",
        "date": "2026-12-07",
        "day": "Monday",
        "subject": "Web Development",
        "full_title": "Programming for Web Development - I",
        "code": "BTBC123",
        "instructor": "Pavitra Lalwani",
        "ia1_key": "Web Development",
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3",
                "title": "Developer Tooling & Version Control",
                "topics": "Terminal, GUI vs CLI, Terminal vs Shell vs Command Line (Bash/Zsh), File System and Directory Structure, Essential Terminal Commands, Flags and Options, Absolute and Relative Paths, Tab Completion, Terminal Shortcuts, Running Shell Commands in Google Colab, Common Error Messages, Introduction to Version Control, Why Git Exists, Git vs GitHub, Core Git Workflow, Staging Area, Branches and Common Git Commands.",
            },
            {
                "module": "Module 4",
                "title": "Responsive Design & JavaScript Fundamentals",
                "topics": "Responsive Web Design Principles, Responsive Lighthouse Fixes, CSS Animations and Transitions, JavaScript Functions, Arrays, Array Methods (map, filter, reduce), Iteration and Array-Based Data Handling.",
            },
        ],
    },
    {
        "id": "ia2-ent",
        "date": "2026-12-07",
        "day": "Monday",
        "subject": "Entrepreneurship",
        "full_title": "Entrepreneurship Thinking and Business Communication",
        "code": "BTBC111",
        "instructor": "Manish Garg",
        "ia1_key": "Entrepreneurship",
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3",
                "title": "Building an Audience",
                "topics": "Community-building principles for audience growth. Engagement mechanics across social platforms. Brand-partnership and collaboration models. Case study: how BST built its own learner community and brand. Activity: Analyse the BST case study and design a community-engagement plan for a personal brand.",
            },
            {
                "module": "Module 4",
                "title": "Distribution & Growth",
                "topics": "Distribution channels available to a personal or product brand. Growth loops versus traditional marketing funnels. Funnel stages – awareness, consideration, conversion. Influencer and affiliate marketing models. Activity: Analyse a real launch campaign and map its distribution and growth strategy.",
            },
        ],
    },
    {
        "id": "ia2-ai",
        "date": "2026-12-08",
        "day": "Tuesday",
        "subject": "AI Foundation",
        "full_title": "AI Foundation - Introduction to Agents",
        "code": "BTBC113",
        "instructor": "Pavitra Lalwani",
        "ia1_key": "AI Foundation",
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3",
                "title": "Reflection & Tool-Use Design Patterns",
                "topics": "The reflection design pattern and why direct generation alone falls short. A chart-generation workflow that applies reflection. Evaluating the impact of reflection and incorporating external feedback. What tools are, how an agent decides to call one, and correct tool-definition syntax.",
            },
            {
                "module": "Module 4",
                "title": "Evaluation, Debugging & Cost Optimisation",
                "topics": "Evaluations (evals) for measuring agentic AI performance. Error analysis and prioritising next steps. Component-level evaluations to isolate failing steps. Addressing identified problems. Latency and cost optimisation across model and prompting choices. A summary of the full agentic-AI development process.",
            },
        ],
    },
    {
        "id": "ia2-maths",
        "date": "2026-12-08",
        "day": "Tuesday",
        "subject": "Mathematics",
        "full_title": "Mathematics - I for Data Science",
        "code": "BTBC112",
        "instructor": "Nishkarsh Saxena",
        "ia1_key": "Mathematics",
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3",
                "title": "Introduction to Probability",
                "topics": "Introduction to Probability, Axioms of Probability, Conditional Probability, Bayes’ Theorem, Random Variables, Probability Mass Functions, Probability Density Functions, Cumulative Distribution Functions, Expectation and Variance.",
            },
            {
                "module": "Module 4",
                "title": "Probability Distributions, Random Variable Transformations and Stochastic Processes",
                "topics": "Transformations of Random Variables, Joint Probability Distributions, Marginal and Conditional Distributions, Covariance and Correlation, Multivariate Gaussian Distribution, Functions of Random Variables, Introduction to Stochastic Processes, Random Walks, Markov Chains.",
            },
        ],
    },
    {
        "id": "ia2-java",
        "date": "2026-12-09",
        "day": "Wednesday",
        "subject": "Java",
        "full_title": "Programming for Problem Solving Using Java (DSA)",
        "code": "BTBC121",
        "instructor": "Ankur Raj",
        "ia1_key": "Java",
        "reporting_note": "Report to examination room at least 15 minutes prior to scheduled time.",
        "modules": [
            {
                "module": "Module 3",
                "title": "Functions, Recursion & Sorting",
                "topics": "Functions and parameters, recursion and the call stack. Divide-and-conquer sorting with Merge Sort and Quick Sort. Bit Manipulation (basic operators: >>, <<, |, &, !, ~).",
            },
            {
                "module": "Module 4",
                "title": "Linked Lists",
                "topics": "Singly linked lists – nodes, pointers, insertion, deletion, and traversal. Doubly linked lists, Circular linked lists.",
            },
        ],
    },
]


def get_next_long_holiday_stretch(from_date_str: str = "2026-11-27", min_days: int = 3):
    start = date.fromisoformat(from_date_str)
    end_limit = start + timedelta(days=90)
    cur = start
    streak = []

    def is_holiday_or_weekend(d: date) -> tuple[bool, str]:
        iso = d.isoformat()
        if iso in CAMPUS_HOLIDAYS:
            return True, CAMPUS_HOLIDAYS[iso]
        if d.weekday() in (5, 6):
            return True, d.strftime("%A")
        return False, ""

    while cur <= end_limit:
        ok, label = is_holiday_or_weekend(cur)
        if ok:
            streak.append((cur, label))
        else:
            if len(streak) >= min_days:
                break
            streak = []
        cur += timedelta(days=1)

    if len(streak) >= min_days:
        s_date, _ = streak[0]
        e_date, _ = streak[-1]
        occasions = [lbl for _, lbl in streak if lbl not in ("Saturday", "Sunday")]
        occasion_str = ", ".join(dict.fromkeys(occasions)) if occasions else "Extended Weekend"
        return {
            "start_date": s_date.isoformat(),
            "end_date": e_date.isoformat(),
            "total_days": len(streak),
            "occasion": occasion_str,
            "days": [{"date": d.isoformat(), "label": lbl} for d, lbl in streak],
        }
    return None


BASE_ASSIGNMENTS = [
    {
        "id": "asg-java-1",
        "title": "Java DSA Lab: Linked Lists & Monotonic Stack",
        "subject": "Java",
        "course_code": "BTBC122",
        "description": "Implement singly/doubly linked list reversal and next-greater-element using a monotonic stack in Java.",
        "due_date": "2026-11-30",
    },
    {
        "id": "asg-ai-1",
        "title": "AI Agent Tool-Use & Reflection Script",
        "subject": "AI Foundation",
        "course_code": "BTBC113",
        "description": "Build a Python agent with two custom tool definitions and a self-reflection critique loop.",
        "due_date": "2026-12-02",
    },
    {
        "id": "asg-math-1",
        "title": "Math SVD & Eigen-Decomposition Worksheet",
        "subject": "Mathematics",
        "course_code": "BTBC112",
        "description": "Compute eigenvalues, eigenvectors, and truncated SVD on the sample dataset and interpret variance retained.",
        "due_date": "2026-12-05",
    },
    {
        "id": "asg-web-1",
        "title": "Web Dev Responsive Portfolio & Fetch Weather App",
        "subject": "Web Development",
        "course_code": "BTBC123",
        "description": "Deploy a responsive CSS Grid portfolio with an asynchronous Fetch API weather widget and Lighthouse >= 90.",
        "due_date": "2026-12-08",
    },
    {
        "id": "asg-ent-1",
        "title": "Entrepreneurship Brand Positioning & Growth Funnel Deck",
        "subject": "Entrepreneurship",
        "course_code": "BTBC111",
        "description": "Prepare a 10-slide brand-to-business pitch deck with positioning, SEO content calendar, and monetisation roadmap.",
        "due_date": "2026-12-12",
    },
    {
        "id": "asg-evs-1",
        "title": "EVS Campus Sustainability Audit Report",
        "subject": "EVS",
        "course_code": "BTCH112",
        "description": "Document energy and water conservation recommendations for the BST Bengaluru campus.",
        "due_date": "2026-11-24",
    },
]

# Distinct completion states per student (IDs completed)
STUDENT_COMPLETED_ASSIGNMENTS = {
    "2392608161": {"asg-evs-1", "asg-java-1"},
    "2392608078": {"asg-evs-1", "asg-java-1", "asg-ai-1", "asg-math-1"},
    "2392608001": {"asg-evs-1", "asg-java-1", "asg-math-1"},
    "2392608012": {"asg-evs-1"},
    "2392608100": {"asg-evs-1", "asg-web-1"},
}


def seed_assignments_rows():
    rows = []
    today = "2026-11-27"
    for usn in STUDENTS:
        done_ids = STUDENT_COMPLETED_ASSIGNMENTS.get(usn, set())
        for a in BASE_ASSIGNMENTS:
            is_done = 1 if a["id"] in done_ids else 0
            if is_done:
                status = "completed"
            elif a["due_date"] < today:
                status = "overdue"
            else:
                status = "pending"
            rows.append(
                (
                    a["id"],
                    usn,
                    a["title"],
                    a["subject"],
                    a["course_code"],
                    a["description"],
                    a["due_date"],
                    status,
                    is_done,
                )
            )
    return rows
