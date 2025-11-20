Task 3 — Project Management (Frontend + Backend)

Overview
- This folder contains the frontend for the Project Management app (Task 3). The frontend is a simple static UI (HTML/CSS/JS) that talks to the Django REST API at `http://localhost:8000/api`.

Files added
- `frontend/js/api.js` — fetch wrappers for the backend endpoints (token-aware, stores token as `authToken` in `localStorage`).
- `frontend/js/app.js` — basic UI wiring: load project list, select project, render Kanban columns, open modals for creating tasks and viewing task details, poll notifications.

Setup & Run
1. Start backend
   - Create a virtualenv and install requirements from the backend `requirements.txt`.
   - Run migrations: `python manage.py migrate`.
   - Create a superuser (optional): `python manage.py createsuperuser`.
   - Run server: `python manage.py runserver` (default `http://127.0.0.1:8000`).

2. Serve frontend
   - The frontend is static files. You can serve them with any static server. Quick way with Python 3 in the `frontend` folder:
     `python -m http.server 3000` (then open `http://localhost:3000`)
   - Alternatively, open `frontend/index.html` directly in a browser, but some browsers block cross-origin requests — serving is preferred.

3. Authentication
- The frontend expects an auth token saved as `authToken` in `localStorage`. If your backend supports token auth, login should return `token` and this will be used automatically.
- If you use session authentication (default Django session), run the frontend from the same origin as the backend and adapt `api.js` to omit the `Authorization` header or use cookie-based requests.

Notes
- Endpoints used (examples):
  - `GET /api/projects/` — list projects
  - `POST /api/projects/create_project/` — create project
  - `GET /api/projects/{id}/` — retrieve project with nested `task_lists` and `tasks`
  - `POST /api/tasks/create_task/` — create task (body: `task_list_id`, `title`, `description`, `priority`)
  - `POST /api/comments/add_comment/` — add comment to task (body: `task_id`, `content`)
  - `GET /api/notifications/` — list notifications

- You may need to adjust endpoint paths or payload keys if your backend implements slightly different names. The frontend is intentionally small and easy to extend.

Next steps you may want me to do
- Add drag & drop between columns and optimistic UI updates.
- Wire authentication flows fully (register/login UI and token handling) if you want.
- Add production-ready build (Webpack/Rollup) or integrate with Django templates to serve frontend from `django.contrib.staticfiles`.
