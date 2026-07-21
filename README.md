# HireLens — AI-Powered Resume Analyzer

HireLens is a full-stack web app that parses resumes (PDF/DOCX), analyzes them against role-specific
skill benchmarks and ATS-friendliness heuristics, and gives users a scored dashboard with actionable
recommendations, a downloadable PDF report, resume history/comparison, and a resume-coaching chat assistant.

## Tech Stack

| Layer     | Tech |
|-----------|------|
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, Recharts |
| Backend   | Node.js, Express, TypeScript |
| Database  | PostgreSQL via Prisma ORM |
| Parsing   | `pdf-parse` (PDF), `mammoth` (DOCX) |
| Auth      | JWT (email/password) |
| Storage   | Local disk (dev) or AWS S3 (prod) — pluggable |
| Reports   | PDFKit |
| Deploy    | Docker, Docker Compose, Nginx, AWS EC2 |

## How analysis works

The analysis engine (`backend/src/services/analysis.service.ts`) is a deterministic, heuristic scoring
engine — no third-party AI API key required, so the app works fully out of the box. It:

- Parses resume text into sections (Summary, Skills, Education, Experience, Projects, Certifications, Achievements)
- Matches detected skills against role-specific skill banks (`roleSkills.data.ts`) for Software Engineer,
  Data Analyst, Data Scientist, Product Manager, DevOps Engineer, and UI/UX Designer
- Computes a **Resume Score** (0-100) and **ATS Score** (0-100)
- Flags missing sections, missing skills, grammar/formatting issues, and generates keyword + summary suggestions

**Optional real LLM integration:** the chat assistant (`backend/src/services/ai.service.ts`) has a pluggable
provider. Set `AI_PROVIDER=anthropic` and `AI_API_KEY=<your key>` in the backend `.env` to route chat
through Claude for richer, conversational coaching. Leave it unset and the app uses a built-in rule-based
assistant — fully functional, zero external calls.

## Project Structure

```
hirelens/
├── backend/                 # Express + TypeScript API
│   ├── src/
│   │   ├── config/          # env, prisma client
│   │   ├── controllers/     # route handlers
│   │   ├── middleware/      # auth, upload, error handling
│   │   ├── routes/          # REST endpoints
│   │   ├── services/        # parsing, analysis engine, storage, reports, AI
│   │   └── utils/           # logger, validation, AppError
│   ├── prisma/schema.prisma # DB schema
│   └── Dockerfile
├── frontend/                 # React + Vite SPA
│   ├── src/
│   │   ├── components/      # Navbar, ScoreGauge, ChatWidget, etc.
│   │   ├── context/         # Auth + Theme providers
│   │   ├── pages/           # Landing, Upload, Dashboard, History, Compare, Admin
│   │   └── lib/              # axios client
│   └── Dockerfile
├── nginx/hirelens.conf       # production reverse-proxy config (AWS EC2)
└── docker-compose.yml        # full stack: postgres + backend + frontend
```

## Local Development (without Docker)

### Prerequisites
- Node.js 20+
- PostgreSQL 14+ running locally (or use `docker compose up postgres`)

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit DATABASE_URL, JWT_SECRET, etc.
npm install
npx prisma db push        # creates tables from schema.prisma
npm run dev                # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                # http://localhost:5173 (proxies /api to :4000)
```

Register a user at `/register`, then go to `/upload` to analyze a resume.

**To create an admin user:** register normally, then update the row directly:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

## Running with Docker Compose (recommended)

```bash
cp backend/.env.example backend/.env   # optional, compose sets most vars itself
docker compose up --build
```

This starts:
- `postgres` on `:5432`
- `backend` on `:4000`
- `frontend` (Nginx, serving the built SPA + proxying `/api`) on `:80`

Visit `http://localhost`.

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for the full list. Key ones:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `JWT_SECRET` | Secret for signing auth tokens — **change in production** |
| `STORAGE_DRIVER` | `local` or `s3` |
| `AWS_S3_BUCKET`, `AWS_REGION` | Required when `STORAGE_DRIVER=s3` (also needs AWS credentials in the environment/IAM role) |
| `AI_PROVIDER`, `AI_API_KEY` | Optional: enables LLM-backed chat assistant |

## REST API Overview

Base URL: `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create account, returns JWT |
| POST | `/auth/login` | — | Login, returns JWT |
| GET | `/auth/me` | ✓ | Current user info |
| POST | `/resumes/upload` | ✓ | Upload resume (`multipart/form-data`, fields: `resume`, `targetRole`), parses + analyzes in one call |
| GET | `/resumes/history` | ✓ | List current user's resumes + latest analysis |
| GET | `/resumes/:id` | ✓ | Get resume + full analysis history |
| GET | `/resumes/compare?ids=a,b,c` | ✓ | Compare 2-3 resumes |
| GET | `/resumes/:id/report` | ✓ | Download PDF analysis report |
| GET | `/resumes/:id/file-url` | ✓ | Get signed/local URL to original file |
| POST | `/chat` | ✓ | Chat assistant (`{ message, resumeId? }`) |
| GET | `/meta/roles` | — | List supported target roles |
| GET | `/admin/stats` | ✓ (admin) | Platform-wide stats |
| GET | `/admin/users` | ✓ (admin) | List all users |
| GET | `/admin/resumes` | ✓ (admin) | List all resumes platform-wide |

All responses follow `{ success: boolean, data?: ..., message?: string }`.

## AWS Deployment Guide (EC2)

This is one straightforward path — Docker Compose on a single EC2 instance behind Nginx + HTTPS.
For larger scale, swap `postgres` for RDS and `STORAGE_DRIVER=s3` for uploads (S3 config already built in).

1. **Launch an EC2 instance** (Ubuntu 22.04 LTS, t3.small or larger). Open inbound ports 22, 80, 443 in the security group.

2. **Install Docker & Docker Compose**
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-plugin
   sudo usermod -aG docker $USER && newgrp docker
   ```

3. **Clone your repo and configure environment**
   ```bash
   git clone <your-repo-url> hirelens && cd hirelens
   cp backend/.env.example backend/.env
   # edit backend/.env: set JWT_SECRET, DATABASE_URL (if using RDS), STORAGE_DRIVER=s3 + AWS_* vars if using S3
   ```

4. **(Recommended for production) Use RDS Postgres instead of the bundled container**
   - Create an RDS Postgres instance, note the endpoint.
   - Set `DATABASE_URL=postgresql://user:pass@<rds-endpoint>:5432/hirelens` in `backend/.env`.
   - Remove/skip the `postgres` service in `docker-compose.yml`.

5. **(Recommended) Use S3 for resume storage**
   - Create an S3 bucket (private, no public access).
   - Attach an IAM role to the EC2 instance (or set `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`) with
     `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject` on that bucket.
   - Set `STORAGE_DRIVER=s3`, `AWS_S3_BUCKET`, `AWS_REGION` in `backend/.env`.

6. **Start the stack**
   ```bash
   docker compose up -d --build
   ```
   Frontend container listens on host port 80 per `docker-compose.yml`. If you're fronting with your own
   Nginx (recommended, see step 7), change the frontend port mapping to `8080:80` and use `nginx/hirelens.conf`.

7. **Put Nginx + HTTPS in front (recommended)**
   ```bash
   sudo apt install -y nginx certbot python3-certbot-nginx
   sudo cp nginx/hirelens.conf /etc/nginx/sites-available/hirelens.conf
   sudo ln -s /etc/nginx/sites-available/hirelens.conf /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d your-domain.com -d www.your-domain.com
   ```

8. **Point your domain's DNS A record** at the EC2 instance's public IP.

9. **Verify**: visit `https://your-domain.com`, register a user, upload a resume.

### Scaling notes
- Move Postgres to RDS and uploads to S3 (both already supported via env vars) before scaling beyond one instance.
- Put the backend behind an Application Load Balancer with 2+ EC2/ECS tasks for horizontal scaling.
- Add a CDN (CloudFront) in front of the static frontend build for global latency.

## Extending

- **New target roles / skills**: edit `backend/src/services/roleSkills.data.ts`.
- **Smarter grammar checking**: swap the heuristic checks in `analysis.service.ts` for a call to
  LanguageTool API or an LLM — the service is isolated for easy replacement.
- **Google OAuth login**: add `passport-google-oauth20` and a new `/auth/google` route; the JWT issuance
  logic (`signToken`) is already decoupled from the login method.
- **Charts**: `recharts` is already installed on the frontend for building trend charts (e.g. score over time
  across resume history).

## License

MIT — free to use and modify for your own projects.
