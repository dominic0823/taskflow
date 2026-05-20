TASKFLOW - Team Task Manager
==============================================
Stack: React + Vercel Serverless Functions + Vercel Postgres
Deploy: 100% on Vercel (frontend + backend + database)

==============================================
  LOCAL DEVELOPMENT (VSCode)
==============================================

PREREQUISITES: Node.js 18+, Vercel CLI

STEP 1 - Install Vercel CLI globally
--------------------------------------
npm install -g vercel

STEP 2 - Install dependencies
--------------------------------------
npm install
cd frontend && npm install && cd ..

STEP 3 - Link to Vercel & create Postgres DB
----------------------------------------------
vercel login
vercel link
vercel storage create   (choose Postgres, name it anything)
vercel env pull .env.local

This pulls POSTGRES_URL and other DB vars into .env.local automatically.

STEP 4 - Run locally
--------------------------------------
vercel dev

App runs at http://localhost:3000
API runs at http://localhost:3000/api/*

==============================================
  DEPLOY TO VERCEL (Production)
==============================================

Option A - CLI (fastest):
  vercel --prod

Option B - GitHub:
  1. Push this entire folder to a GitHub repo
  2. Go to https://vercel.com -> New Project -> Import repo
  3. Leave all settings as default (vercel.json handles everything)
  4. Go to Storage tab -> Create Postgres DB -> Attach to project
  5. Click Deploy

Environment Variables needed (auto-set when using Vercel Postgres):
  POSTGRES_URL          (auto)
  POSTGRES_PRISMA_URL   (auto)
  JWT_SECRET            (add manually: any random string)

==============================================
  PROJECT STRUCTURE
==============================================

taskflow-vercel/
  api/
    auth/
      login.js          POST /api/auth/login
      signup.js         POST /api/auth/signup
    projects/
      index.js          GET/POST /api/projects
      [id].js           GET/PUT/DELETE /api/projects/:id
      [id]/
        members.js      POST/DELETE /api/projects/:id/members
    tasks/
      index.js          POST /api/tasks
      my.js             GET /api/tasks/my
      [id].js           PUT/DELETE /api/tasks/:id
      project/
        [projectId].js  GET /api/tasks/project/:projectId
    users/
      index.js          GET /api/users
      me.js             GET /api/users/me
      stats.js          GET /api/users/stats
  lib/
    auth.js             JWT helpers
    cors.js             CORS headers
    db.js               Vercel Postgres + schema init
  frontend/
    src/
      App.js            Routes
      api.js            Axios client
      context/          Auth context
      pages/            Login, Signup, Dashboard, Projects, ProjectDetail
      components/       Layout (sidebar)
    public/
      index.html

==============================================
  FEATURES
==============================================
- JWT Auth (Signup / Login)
- Roles: Admin (full control) / Member
- Projects: create, view, delete, invite members by email
- Tasks: create, edit, delete, assign, due dates, priority
- Filter tasks by status (todo / in-progress / done / blocked)
- Quick inline status change
- Dashboard: stats + personal task list with overdue highlighting
- 100% serverless, no separate backend server needed

==============================================
  API SUMMARY
==============================================
All routes except /api/auth/* require:
  Header: Authorization: Bearer <JWT_TOKEN>

POST   /api/auth/signup         { name, email, password, role }
POST   /api/auth/login          { email, password }
GET    /api/projects
POST   /api/projects            { name, description }
GET    /api/projects/:id
PUT    /api/projects/:id        { name, description }
DELETE /api/projects/:id
POST   /api/projects/:id/members   { email, role }
DELETE /api/projects/:id/members   { userId }
GET    /api/tasks/my
GET    /api/tasks/project/:id   ?status= &priority=
POST   /api/tasks               { title, description, status, priority, project_id, assignee_id, due_date }
PUT    /api/tasks/:id
DELETE /api/tasks/:id
GET    /api/users
GET    /api/users/me
GET    /api/users/stats
