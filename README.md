# Exam Proctoring App (Frontend)

React + Vite UI for an exam proctoring system. Users can sign up, log in with JWT, take timed multiple‑choice exams, and see results instantly. The UI is built with Tailwind CSS.

## Features

- Login and Signup with JWT (SimpleJWT on backend)
- Exam list page
- Take exam page with:
  - Multiple choice questions
  - Previous/Next navigation
  - Countdown timer enforced server-side and client-side
  - Submit to get immediate result
- Result page with score
- Protected routes; frontend auto‑attaches and refreshes tokens

## Tech Stack

- Frontend: React 19, Vite 7, Tailwind CSS 4
- Backend: Django 5, DRF, SimpleJWT
- Database: MySQL (can be swapped for PostgreSQL)

## Prerequisites

- Node 18+ and npm
- Python 3.10+ and a virtual environment (already present at `env/` in this repo)
- MySQL running locally (or adjust backend settings for PostgreSQL/SQLite)

## Local Setup

1) Backend

- Open a terminal in `backend/` and activate the venv:
  - Windows PowerShell: `..\env\Scripts\Activate.ps1`
- Ensure dependencies are installed (already present in the venv). If creating a fresh env, install:
  - `pip install django djangorestframework djangorestframework-simplejwt pymysql`
- Configure DB in `backend/backend/settings.py` (defaults to MySQL `exam_db`). Create the DB if needed:
  - `CREATE DATABASE exam_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
- Run migrations and seed sample data:
  - `python manage.py migrate`
  - `python manage.py seed_exam`
- Run the API server:
  - `python manage.py runserver 0.0.0.0:8000`

API endpoints (auth + exams):

- POST `/api/auth/signup/`
- POST `/api/auth/token/` and `/api/auth/token/refresh/`
- GET `/api/exams/`, GET `/api/exams/:id/`
- POST `/api/exams/:id/start/`
- POST `/api/attempts/:attemptId/answer/`
- POST `/api/attempts/:attemptId/finish/`
- GET `/api/attempts/:attemptId/result/`

2) Frontend

- Open another terminal in `frontend/` and install deps:
  - `npm install`
- Start the dev server:
  - `npm run dev`
- App will run on `http://localhost:5173` (or another free port). Proxy to backend is configured at `/api` in `vite.config.js`.

## Tailwind CSS

- Tailwind v4 is configured via PostCSS using `@tailwindcss/postcss`.
- Entry CSS: `src/index.css` with `@import "tailwindcss";`

## Auth Flow (Frontend)

- `src/api.js` automatically adds the `Authorization: Bearer <accessToken>` header.
- On 401 responses, it refreshes the token once using the refresh token; if that fails it clears tokens and the app redirects to login.

## Project Structure (Frontend)

- `src/pages/Login.jsx` – Login UI
- `src/pages/Signup.jsx` – Signup UI
- `src/pages/Exams.jsx` – Exam list
- `src/pages/TakeExam.jsx` – Take exam (questions, nav, timer, submit)
- `src/pages/Result.jsx` – Result view
- `src/components/Header.jsx` – Top bar (hidden on login/signup/exam/result per UX)
- `src/api.js` – Fetch helpers with JWT handling
- `src/App.jsx` – Routes and protection

## Common Issues

- Proxy errors in Vite: ensure backend is running at `http://127.0.0.1:8000` (see `vite.config.js`).
- 401 on login: sign up first or create a superuser (`python manage.py createsuperuser`).
- Tailwind styles not visible: hard refresh the browser; ensure `index.css` is imported by `src/main.jsx`.

## Production Notes

- Disable `DEBUG` in Django and set proper `ALLOWED_HOSTS`.
- Use a production WSGI/ASGI server and a managed DB.
- Consider CORS and HTTPS for JWT security.
