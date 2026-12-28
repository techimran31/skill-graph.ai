# Ziro — Career Readiness Platform

Full-stack LMS-style career platform: assessments → AI evaluation → role fit → personalised learning →
Skill Passport → job matching and application tracking.

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 — no chart or state library.
- **Backend:** FastAPI, SQLAlchemy 2, Pydantic v2, JWT auth, SQLite (Postgres-ready), optional OpenAI-compatible LLM.

---

## 1. Run it

Two terminals. **Always run the backend from `backend/`** (not `backend/app/`) so `app` is importable.

### Backend

```bash
cd backend
python -m venv .venv
.venv/Scripts/activate            # Windows (PowerShell: .venv\Scripts\Activate.ps1)
# source .venv/bin/activate       # macOS / Linux
pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- Health: http://localhost:8000/health

On first boot it creates `lms.db` and seeds roles, assessments, courses and jobs (idempotent).
The seed runs when `SEED_DATA=true` in `backend/.env`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. `/api/*` is proxied to the backend via `next.config.ts`
(`API_URL` in `frontend/.env.local`).

A ready-made demo login exists in the seeded database:

```
demo@ziro.app / password123
```

Run tests:

```bash
cd backend && .venv/Scripts/python.exe -m pytest -q     # 18 tests
cd frontend && npx tsc --noEmit && npm run build
```

> **Windows note:** if SQLAlchemy fails with
> `DLL load failed ... Application Control policy has blocked this file`,
> the default venv installation inside this project already works because the blocked
> compiled wheels were removed, letting SQLAlchemy use its pure-Python fallback.
> If you recreate the venv, re-run:
> `find .venv/Lib/site-packages/sqlalchemy -name "*.pyd" -delete`

---

## 2. What's implemented

### Backend modules (`app/modules/`)

| Module | Highlights |
| --- | --- |
| `authentication` | Register, login, OAuth2 password token, PBKDF2-hashed passwords, JWT |
| `users` | Profile CRUD, target-role selection, resume analysis, public profile, password change |
| `assessments` | List/detail (answers never exposed), submit, per-question feedback, attempt history |
| `skills` | Live skill scores, skill taxonomy |
| `rolefit` | Weighted role-fit score, gap list, compare all roles |
| `coding` | Sandboxed Python runner against test cases |
| `communication` | Communication prompts + rubric evaluation |
| `learning` | Course catalog, gap-ranked recommendations, enrollment, progress, score lift on completion |
| `agents` | 10-agent AI team (Zaara, Ayan, Veda, Resume AI, Career AI, Skill AI, Placement AI, BuildAI, CompanySets, Apply Jobs) with RAG context, daily plan and chat, LLM with deterministic fallback |
| `gamification` | Ziro Points ledger derived from real activity, tier progress (Starter → Explorer → Achiever), earn-method catalog |
| `jobs` | Job list/search, match scoring against verified skills, detail with match explanation |
| `applications` | Tracker CRUD, status stages, plan-gated Auto-Apply |
| `passport` | Consolidated passport, share slug, public passport |
| `payments` | Plans, mock checkout that upgrades the account, history |
| `notifications` | In-app notifications, read/read-all, contact form |

Supporting layers: `app/core` (security, permissions, DB), `app/ai` (evaluation, role fit,
recommendation, resume parsing, sandbox, LLM, RAG), `app/repositories`, `app/services`,
`app/schemas`, `app/models`, `app/seed.py`.

Authorization: every user-scoped route requires a bearer token; Auto-Apply requires the `pro`
or `premium` plan (`require_plan`), admins bypass plan checks.

### Frontend routes

`/`, `/about`, `/pricing`, `/contact`, `/internship`, `/login`, `/register`,
`/dashboard`, `/assessments`, `/assessments/[id]`, `/assessments/[id]/result/[attemptId]`,
`/role-fit`, `/zirolearn`, `/skill-passport`, `/skill-passport/[slug]`, `/zilolab`,
`/ziroworkspace`, `/agent-studio`, `/auto-apply`, `/resume`, `/account`,
`/programs/[slug]` (10 program pages).

Signed-out visitors see the marketing mega-menu (Ziro For Students, Ziro For Professionals,
Ziro Jobs, Ziro For Recruiters, Ziro For Universities, Pricing, Sign In) defined in
`src/components/navbar/navData.ts`; signed-in users get the app shell
(`src/components/shell/`): sticky top bar with What's New, notifications, Ziro Points balance
and My Account menu, plus a grouped sidebar (My Journey, Practice, Exams, Build & Portfolio,
Support) with a collapsed icon rail, mobile drawer, and a collapsible "More" section.

The signed-in dashboard (`src/components/dashboard/home.tsx`) surfaces the daily AI-coach plan,
quick access, hackathons, readiness/discipline cards, the Ziro Points wallet with earn/spend
options, and the 10-agent AI team. `/agent-studio` is a real chat UI (per-agent history and
suggested prompts), `/resume` runs AI resume analysis, and `/account` covers profile and
password changes.

Each page is wired to the API: assessments submit real answers (MCQ, code with run-tests, free text),
role fit is computed by the backend, learning enrollment changes skill scores, and the passport
regenerates on every visit.

---

## 3. The eight-step workflow, end to end

1. **Register** → `/register` creates the student + empty profile.
2. **Select career role** → dashboard prompt or `/role-fit` sets `target_role_id`.
3. **Skill assessment** → four seeded tracks: technical, aptitude, coding, communication.
4. **AI evaluation** → `app/ai/evaluation.py` grades MCQ, executes coding tests in a subprocess,
   and scores text on keyword coverage/structure. Results update `skill_scores`.
5. **Role-fit analysis** → weighted comparison of skill scores vs role requirements.
6. **Personalized learning** → courses ranked by gap × weight, level-matched; completion lifts scores.
7. **Skill Passport** → consolidated profile, readiness label, strengths, gaps, shareable public URL.
8. **Career opportunities** → match-ranked jobs, application tracker, Auto-Apply (Pro+).

---

## 4. Configuration (`backend/.env`)

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | Defaults to SQLite. Use `postgresql+psycopg://user:pass@host/db` for Postgres. |
| `SECRET_KEY` | JWT signing key — change in production. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL (default 24h). |
| `CORS_ORIGINS` | Comma-separated allowed origins. |
| `AUTO_CREATE_TABLES` / `SEED_DATA` | Dev convenience; set false and use Alembic in production. |
| `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` | Optional OpenAI-compatible endpoint. Empty = rule-based agent replies. |
| `CODE_EXECUTION_ENABLED`, `CODE_EXECUTION_TIMEOUT_SECONDS` | Coding sandbox controls. |

Migrations: `backend/migrations` is a ready Alembic environment
(`alembic revision --autogenerate -m "init"` then `alembic upgrade head`).

## 5. Production hardening checklist

- Run the coding sandbox in an isolated container (it runs user code with the API's OS permissions today).
- Replace the mock payment endpoint with Razorpay/Stripe order creation + webhook signature verification.
- Swap `SECRET_KEY`, disable `AUTO_CREATE_TABLES`, use Postgres, and serve the API behind HTTPS.
- Add rate limiting on auth, assessment submission and the coding runner.
- Auto-Apply currently records applications in the tracker; add ATS/portal integrations before
  claiming external submissions.

## 6. Project layout

```
backend/
  app/
    main.py, config.py, seed.py
    core/        security.py, permissions.py, database.py
    modules/     authentication, users, assessments, skills, rolefit, coding,
                 communication, learning, agents, jobs, applications, passport,
                 payments, notifications   (each has router.py)
    ai/          llm_service, rag_service, recommendation, evaluation,
                 rolefit, resume_analysis, sandbox
    models/ schemas/ repositories/ services/ api/ tests/
  migrations/ requirements.txt .env Dockerfile
frontend/
  src/
    app/         (all routes above)
    components/  common, navbar, footer, dashboard, charts, forms
    services/    api.ts (fetch client) + typed service modules
    hooks/ store/ context/ utils/ types/
  public/{images,icons,logos} package.json next.config.ts
```
