# PhishGuard — Phishing Awareness and Detection Platform

A complete, real-world full-stack **MERN** cybersecurity platform built with **React, Tailwind CSS, Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, and bcrypt**.

---

## Features

1. **Home Page** — Cybersecurity-themed landing page with dark navy/cyan design, introduction, navigation bar, Login & Register links.
2. **User Authentication** — Registration, Login, Logout, `bcryptjs` hashing (cost 12), JWT (`HS256`) session authentication, and automatic token invalidation on password change.
3. **User Dashboard** — Total URLs analyzed, safe-looking vs. suspicious counts, email scans, quiz scores, 7-day trend chart, risk breakdown donut chart, awareness progress bar, and unified recent activity timeline.
4. **Phishing Awareness Center** — Phishing attack types, annotated real-world-style phishing email examples, side-by-side legitimate vs. suspicious comparisons, and actionable prevention tips.
5. **Suspicious URL Checker** — Pure **offline static heuristic analysis** (never visits, fetches, pings, or executes submitted URLs). Detects raw/encoded IP hosts, URL shorteners, Punycode/IDN homographs, hidden Unicode chars, embedded `@` tricks, brand impersonation & typosquatting, suspicious TLDs, excessive subdomains, open redirects, dangerous schemes (`javascript:`, `data:`), and risky extensions.
6. **Email Pattern Checker** — Detects urgency pressure, fake login / credential harvesting phrases, threats, financial/gift-card lures, generic greetings, risky attachments/macros, spoofed sender display names, free webmail impersonation, and statically extracts/analyzes embedded URLs.
7. **Awareness Quiz** — 18 curated multiple-choice cybersecurity questions across URL safety, email recognition, attack types, authentication, attachments, and incident response. Instant correct/incorrect feedback with explanations, server-side grading (answers never leaked before submission), category breakdown, and saved results.
8. **Analysis History** — Searchable, filterable MongoDB history of URL analyses, email analyses, and quiz attempts with detail modals and record deletion.
9. **Profile & Settings** — View account stats, update profile details, change password securely, and log out.

---

## Project Structure

```text
Phishing-Awareness-Platform/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/      # Layout shell, navbar, protected route, UI primitives
│   │   ├── context/         # AuthContext (JWT session management)
│   │   ├── data/            # Phishing awareness educational content
│   │   ├── pages/           # All 9 application views + 404
│   │   └── services/        # Axios API client with JWT interceptor
│   ├── .env.example
│   └── package.json
├── server/                  # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/          # MongoDB Atlas connection
│   │   ├── controllers/     # Auth, URL, Email, Quiz, Dashboard, History
│   │   ├── middleware/      # JWT protect, express-validator, error handler
│   │   ├── models/          # User, UrlAnalysis, EmailAnalysis, QuizResult
│   │   ├── routes/          # Express routers under /api/*
│   │   ├── utils/           # urlAnalyzer, emailAnalyzer, quizQuestions, token
│   │   └── index.js         # Express entry point
│   ├── tests/               # Node built-in unit tests for analyzers & quiz grader
│   ├── .env.example
│   └── package.json
└── docs/
    └── SECURITY_TESTING.md  # OWASP ZAP, Burp Suite & Wireshark testing guide
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+ (tested on v24)
- **npm** v9+
- **MongoDB Atlas** free cluster (or local MongoDB instance)

### 1. Configure MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with **Read and write to any database** privileges.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for local testing).
4. Copy your connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/phishing_awareness?retryWrites=true&w=majority`).

### 2. Setup & Run the Backend (`server`)

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set your real `MONGODB_URI` and a strong random `JWT_SECRET` (32+ characters). You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Run unit tests (no database required):
```bash
npm test
```

Start the API server:
```bash
npm run dev
```

The backend runs at `http://localhost:5000`. Verify with `GET http://localhost:5000/api/health`.

### 3. Setup & Run the Frontend (`client`)

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Reference

All protected routes require header `Authorization: Bearer <JWT_TOKEN>`.

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `POST` | `/api/auth/logout` | Protected | Log out current session |
| `GET` | `/api/auth/me` | Protected | Current user profile & activity counts |
| `PUT` | `/api/auth/profile` | Protected | Update profile details |
| `PUT` | `/api/auth/change-password` | Protected | Change password & rotate JWT |
| `POST` | `/api/urls/analyze` | Protected | Statically analyze a URL and save result |
| `GET` | `/api/urls` | Protected | List current user's URL analyses |
| `GET` | `/api/urls/:id` | Protected | Get single URL analysis (owner only) |
| `DELETE` | `/api/urls/:id` | Protected | Delete URL analysis (owner only) |
| `POST` | `/api/emails/analyze` | Protected | Analyze email content & embedded URLs |
| `GET` | `/api/emails` | Protected | List current user's email analyses |
| `GET` | `/api/emails/:id` | Protected | Get single email analysis (owner only) |
| `DELETE` | `/api/emails/:id` | Protected | Delete email analysis (owner only) |
| `GET` | `/api/quiz/questions` | Protected | Get 18 quiz questions (answers hidden) |
| `POST` | `/api/quiz/check-answer` | Protected | Instant feedback for one question |
| `POST` | `/api/quiz/submit` | Protected | Submit & grade quiz server-side |
| `GET` | `/api/quiz/results` | Protected | Get current user's past quiz results |
| `GET` | `/api/dashboard/summary` | Protected | Aggregated KPIs, trends & recent feed |
| `GET` | `/api/history` | Protected | Unified searchable history |
| `DELETE` | `/api/history/:type/:id` | Protected | Delete a `url`, `email`, or `quiz` record |

---

## MongoDB Collections

- `users` — User accounts with `bcrypt` hashed passwords (`select: false`) and `passwordChangedAt`
- `url_analyses` — Static URL scan records scoped by `user` ObjectId
- `email_analyses` — Email scan records, phrase matches, and extracted URL scores scoped by `user`
- `quiz_results` — Graded quiz attempts, category breakdowns, and answer reviews scoped by `user`

---

## Security Testing

See [docs/SECURITY_TESTING.md](docs/SECURITY_TESTING.md) for step-by-step instructions to audit this platform locally using **OWASP ZAP**, **Burp Suite**, and **Wireshark**.

---

## Security Disclaimer

Static pattern analysis inspects URL and email strings only — it does **not** visit external websites or guarantee that a link or message is 100% safe. Always verify unexpected requests through official channels and keep MFA enabled.
