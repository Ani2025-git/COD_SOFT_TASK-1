# COD_SOFT_TASK1 — JobBoard: Full-Stack Job Board Application

A complete job board built with **React (Vite)**, **Node.js / Express**, and **MongoDB**.
Employers post and manage jobs; candidates search, apply, and track applications; both get
email notifications. Ready to push to **GitHub** and deploy on **Render**.

```
job-board/
├── server/          Express API + MongoDB models
└── client/          React (Vite) front end
```

## Features

- **Home page** — welcome hero + featured/latest job listings
- **Job listings page** — searchable, filterable, paginated list
- **Job detail page** — full description, requirements, apply button
- **Employer dashboard** — post/edit/close jobs, view applicants per job
- **Candidate dashboard** — edit profile/resume, track application statuses
- **Application flow** — form + resume upload (PDF/DOC), one application per job
- **Search** — keyword, location, category, job type filters
- **Email notifications** — sent on successful application and on status change
- **JWT authentication** — separate employer/candidate roles, bcrypt password hashing
- **Responsive UI** — mobile-first layout, works down to small phones

## 1. Local setup

### Prerequisites
- Node.js 18+
- A MongoDB database (local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- (Optional but recommended) A Gmail account + [App Password](https://myaccount.google.com/apppasswords) for email notifications

### Backend

```bash
cd server
cp .env.example .env     # then fill in the values, see below
npm install
npm run dev               # starts on http://localhost:5000
```

`.env` values:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/jobboard
JWT_SECRET=some_long_random_string
CLIENT_URL=http://localhost:5173
EMAIL_USER=youraddress@gmail.com
EMAIL_PASS=your_16_char_app_password
```

If you leave `EMAIL_USER`/`EMAIL_PASS` blank, the app still works — it just logs emails to
the console instead of sending them, so you can develop without setting up email right away.

### Frontend

```bash
cd client
cp .env.example .env      # set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                # starts on http://localhost:5173
```

Open http://localhost:5173. Register once as an **Employer** and once as a **Candidate**
(use two different emails / two browser profiles) to try the full flow.

## 2. Push to GitHub

```bash
cd COD_SOFT_TASK1
git init
git add .
git commit -m "Initial commit: job board app"
git branch -M main
git remote add origin https://github.com/<your-username>/COD_SOFT_TASK-1.git
git push -u origin main
```

Both `server/.gitignore` and `client/.gitignore` already exclude `node_modules`, `.env`,
and uploaded files, so secrets and dependencies never get committed.

## 3. Deploy on Render

You will create **three** things on Render: a MongoDB database (use Atlas, Render has no
native Mongo), a **Web Service** for the API, and a **Static Site** for the React app. The
included `render.yaml` (Blueprint) does the last two for you automatically.

### 3a. Database
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add a database user + password, and allow network access from `0.0.0.0/0` (Render's IPs
   are dynamic) under Network Access.
3. Copy the connection string — this is your `MONGO_URI`.

### 3b. One-click with the Blueprint
1. Push this repo to GitHub (step 2 above).
2. In the Render dashboard: **New → Blueprint**, connect your repo. Render reads
   `render.yaml` at the repo root and proposes two services: `jobboard-api` and
   `jobboard-client`.
3. Before deploying, fill in the environment variables it asks for:
   - `MONGO_URI` — your Atlas connection string
   - `JWT_SECRET` — any long random string
   - `EMAIL_USER` / `EMAIL_PASS` — optional, for email notifications
4. `render.yaml` sets `VITE_API_URL` to `https://jobboard-api.onrender.com/api` by
   default. Render service URLs always follow `https://<service-name>.onrender.com`,
   so if you rename the `jobboard-api` service, update this value in `render.yaml`
   (or under the `jobboard-client` service → Environment after deploying) to match.
5. Click **Apply**. Render builds and deploys both services.
6. Once both are live, set `CLIENT_URL` on `jobboard-api` to your client's Render URL
   (e.g. `https://jobboard-client.onrender.com`) so CORS and email links work correctly.

### 3c. Manual setup (if you'd rather not use the Blueprint)
**API (Web Service)**
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment: add `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `EMAIL_USER`, `EMAIL_PASS`

**Client (Static Site)**
- Root directory: `client`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Environment: `VITE_API_URL=https://<your-api-service>.onrender.com/api`
- Add a rewrite rule `/* → /index.html` (Render Static Site → Redirects/Rewrites) so
  client-side routing works on refresh.

> Free Render web services spin down after inactivity, so the first request after idle
> can take ~30–50 seconds — this is normal.

## Troubleshooting a live Render deploy

- **Service name got a random suffix** — Render subdomains are global. If `jobboard-api`
  or `jobboard-client` was already taken by another user, yours becomes something like
  `jobboard-api-a1b2.onrender.com`. Always copy the *real* URL from each service's
  dashboard page rather than assuming the plain name — then update `VITE_API_URL` in
  `render.yaml` (or directly in the `jobboard-client` env vars) to match.
- **CORS error in the browser console** — means `CLIENT_URL` on `jobboard-api` doesn't
  exactly match your live client URL. Set it under `jobboard-api` → Environment, save,
  and wait for the automatic redeploy.
- **Static site env var changes don't seem to apply** — for `jobboard-client`, env vars
  are baked into the JS bundle at *build* time, not read at runtime. After changing
  `VITE_API_URL`, you must trigger a fresh build (Manual Deploy → Deploy latest commit,
  or "Clear build cache & deploy" if the old bundle seems to be cached).
- **`bad auth` in the API logs** — the `MONGO_URI` credentials are wrong. Go to Atlas →
  Database Access → edit your user → generate a new autogenerated password (avoids
  special-character encoding issues) → rebuild the connection string → update
  `MONGO_URI` in Render.
- **`{"message":"Route not found: /"}` at the API's root URL** — this is expected and
  fine. The API only serves routes under `/api/...`; check `/api/health` instead.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router, Vite, plain CSS (custom design system) |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| File upload | Multer (resumes stored on disk under `server/uploads`) |
| Email | Nodemailer |

## Notes on file storage

Render's free filesystem is **ephemeral** — uploaded resumes stored in `server/uploads`
will be wiped on redeploy/restart. For a production deployment, swap `middleware/upload.js`
to upload to S3/Cloudinary instead of local disk (the rest of the app only depends on the
resulting URL, so this is a small, isolated change).
