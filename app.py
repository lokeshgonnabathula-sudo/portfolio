
import sqlite3
from datetime import datetime
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)
DB_NAME = "messages.db"


def init_db():
    with sqlite3.connect(DB_NAME) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


PORTFOLIO_DATA = {
    "name": "Lokesh Gonnabathula",
    "short_name": "Lokesh.dev",
    "roles": [
        "Data Science Undergraduate",
        "Python & ML Developer",
        "Data Analyst & BI Builder",
        "Flask Web Developer",
    ],
    "summary": (
        "Final-year Computer Science (Data Science) undergraduate with hands-on "
        "experience in Python, SQL, and machine learning through personal projects "
        "covering predictive modeling. Skilled in data analysis, data visualization, "
        "and web fundamentals, seeking an entry-level opportunity in Data Science, "
        "Machine Learning, or Software Development."
    ),
    "email": "lokeshgonnabathula@gmail.com",
    "phone": "+91 9390785298",
    "location": "Visakhapatnam, Andhra Pradesh",
    "github": "https://github.com/lokeshgonnabathula-sudo",
    "projects": [
        {
            "number": "01",
            "category": "Full-Stack Web App",
            "title": "Library Management System",
            "description": (
                "Full-stack web application to manage a library catalog with instant "
                "search by book title or author. Supports member registration, adding "
                "books, and issuing/returning books with a 14-day due date. Blocks "
                "issuing of unavailable books, highlights overdue records, and comes "
                "preloaded with a 50-book dataset."
            ),
            "highlights": [
                "Search catalog dynamically by title or author",
                "Member registration & 14-day automated due-date tracking",
                "Blocks unavailable book checkouts & flags overdue records",
                "Preloaded 50-book SQLite catalog dataset",
            ],
            "tech": ["Python", "Flask", "SQLite", "HTML5", "CSS3"],
            "github": "https://github.com/lokeshgonnabathula-sudo",
        }
    ],
    "education": [
        {
            "period": "2023 – 2027",
            "degree": "B.Tech — Computer Science with Data Science",
            "institution": "Raghu Engineering College (Autonomous), Visakhapatnam",
            "score": "CGPA: 7.30 / 10",
        },
        {
            "period": "2021 – 2023",
            "degree": "Intermediate (12th Grade) — MPC Stream",
            "institution": "Sri Chaitanya Junior College, Visakhapatnam",
            "score": "Percentage: 80.6%",
        },
        {
            "period": "2021",
            "degree": "Secondary School Education (10th Grade)",
            "institution": "Bala Bhanu Vidyalayam, Visakhapatnam",
            "score": "Marks: 577 / 600",
        },
    ],
    "certifications": [
        {
            "date": "Jul – Oct 2026",
            "title": "Cloud Computing",
            "issuer": "NPTEL",
        },
        {
            "date": "Sep 2025",
            "title": "Power BI for Beginners",
            "issuer": "Microsoft / Simplilearn SkillUp",
        },
        {
            "date": "Dec 2024",
            "title": "Python 3.x — Programming Course (Hands-On)",
            "issuer": "Skill Rack",
        },
    ],
    "activities": [
        {
            "date": "2025",
            "title": "National Students Paryavaran Competition (NSPC 2025)",
            "detail": "Participated in the national-level environmental awareness initiative.",
        },
        {
            "date": "July 2024",
            "title": "NSS One-Day Community Service Initiative",
            "detail": "Completed community outreach under NSS at Raghu Engineering College.",
        },
    ],
    "skills": {
        "Programming Languages": ["Python", "C", "Java (Basic)", "SQL"],
        "Frameworks & Web": ["Flask", "HTML5", "CSS3", "JavaScript"],
        "Data & Databases": ["Power BI", "MySQL", "SQLite", "Predictive Modeling"],
        "Tools & Creative": ["Git", "VS Code", "Jupyter Notebook", "CapCut", "DaVinci Resolve"],
    },
    "hobbies": ["Video Editing", "Videography", "Cricket", "Chess", "Badminton"],
    "languages": ["Telugu", "English"],
}


@app.route("/")
def index():
    return render_template("index.html", data=PORTFOLIO_DATA)


@app.route("/api/contact", methods=["POST"])
def contact():
    payload = request.get_json(silent=True) or request.form
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    subject = (payload.get("subject") or "Portfolio Inquiry").strip()
    message = (payload.get("message") or "").strip()

    if not name or not email or not message:
        return jsonify({"status": "error", "message": "Please fill in all required fields."}), 400

    with sqlite3.connect(DB_NAME) as conn:
        conn.execute(
            "INSERT INTO contact_messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)",
            (name, email, subject, message, datetime.now().isoformat(timespec="seconds")),
        )

    return jsonify({"status": "success", "message": f"Thanks {name}! Your message has been saved."})


if __name__ == "__main__":
    init_db()
    app.run(debug=True)