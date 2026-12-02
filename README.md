# Event Management Web Application


A full-stack event management and registration web application built with **React (Vite)**, **FastAPI**, and **SQLite**. It provides a public portal for browsing and registering for events, alongside a JWT-protected admin dashboard for managing events and viewing registrations.

---

## 1. Features

### Public Side

* **Event Listing:** Browse events clearly separated by status (**Upcoming**, **Past**, and **Registration Closed / Full**).
* **Event Details:** View full event descriptions, date and time, venue, banner image, and remaining capacity.
* **Event Registration:** Register with full name, email, and phone number.
* Client-side and server-side field validation.
* Prevents duplicate registrations per event (enforced by email).
* Blocks registration for past, closed, or full events.



### Admin Side

* **JWT Authentication:** Protected admin routes; unauthenticated users are redirected to the login page.
* **Dashboard:** Overview of total events, total registrations, and upcoming events.
* **Event Management:** Create, view, edit, and delete events.
* Deleting an event cascades to its registrations, with a confirmation dialog showing how many registrations will be removed.


* **Registration Management:** View all registrations for a specific event, see total counts, and search by name or email.

### UI & Responsiveness

* Responsive layout for desktop, tablet, and mobile screens.
* Admin tables automatically convert into stacked cards on mobile devices.
* Clear loading indicators, empty states, and inline validation error messages.

---

## 2. Tech Stack

* **Frontend:** React (Vite), React Router, Plain CSS (with CSS variables)
* **Backend:** Python 3.11+, FastAPI, Pydantic, PyJWT / Passlib
* **Database:** SQLite with SQLAlchemy ORM (configurable to PostgreSQL via `DATABASE_URL`)

---

## 3. Project Structure

```text
event-management/
├── backend/
│   ├── app/
│   │   ├── routers/          # Public and admin API route handlers
│   │   ├── config.py         # Environment configuration
│   │   ├── database.py       # SQLAlchemy engine and session setup
│   │   ├── errors.py         # Custom exception handlers
│   │   ├── main.py           # FastAPI app entry point & CORS
│   │   ├── models.py         # SQLAlchemy database models
│   │   ├── schemas.py        # Pydantic request/response schemas
│   │   └── security.py       # Password hashing & JWT verification
│   ├── .env.example          # Example environment variables
│   ├── make_admin.py         # Script to generate/update admin credentials
│   └── requirements.txt      # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── api/              # API client and token storage
│   │   ├── auth/             # Auth context and provider
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Public and admin pages
│   │   ├── utils/            # Formatting helpers
│   │   ├── App.jsx           # Route definitions
│   │   ├── index.css         # Global and responsive styles
│   │   └── main.jsx          # React entry point
│   └── index.html
├── .gitignore
└── README.md

```

---

## 4. Database Schema & Design Decisions

### Tables

* **`events`**: `id`, `title`, `description`, `venue`, `start_at`, `registration_deadline` (optional), `capacity` (optional), `banner_url` (optional), `created_at`, `updated_at`
* **`registrations`**: `id`, `event_id` (FK -> `events.id`), `full_name`, `email` (stored lowercase), `phone`, `created_at`

### Key Design Decisions

* **Duplicate Prevention:** A database-level unique constraint on `(event_id, email)` prevents duplicate registrations even under concurrent requests.
* **Calculated Event Status:** Event status (`open`, `closed`, `past`) is calculated dynamically by the server rather than stored, ensuring it is always accurate.
* **Cascade Delete:** Deleting an event permanently deletes its associated registrations via database cascade, paired with a UI confirmation warning.
* **Session Storage:** Admin JWT tokens are stored in `sessionStorage` so sessions clear automatically when the browser tab is closed.

---

## 5. Setup & Installation

### Prerequisites

* Python 3.11+
* Node.js 18+ (tested with v22)
* Git

### 1. Clone the Repository

```bash
git clone <https://github.com/internship-parro/event-management>
cd event-management

```

### 2. Backend & Database Setup

```bash
cd backend
python -m venv .venv

# Activate virtual environment
# On Windows (PowerShell):
.venv\Scripts\Activate.ps1
# On macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt

```

Create your `.env` file from the example:

```bash
cp .env.example .env

```

Generate your admin credentials and add them to `.env`:

```bash
python make_admin.py

```

Start the backend server (SQLite database `events.db` is created automatically on startup):

```bash
uvicorn app.main:app --reload --port 8000

```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev

```

The app will be available at `http://localhost:5173`.

---

## 6. Environment Variables

Configure these in `backend/.env` (never commit `.env` to Git):

| Variable | Description | Example |
| --- | --- | --- |
| `DATABASE_URL` | SQLAlchemy database connection string | `sqlite:///./events.db` |
| `SECRET_KEY` | Secret key used to sign JWT tokens | `your-random-secret-key` |
| `ADMIN_USERNAME` | Admin login username | `admin` |
| `ADMIN_PASSWORD_HASH` | Hashed admin password (from `make_admin.py`) | `$2b$12$...` |
| `TOKEN_EXPIRE_MINUTES` | JWT session expiration time in minutes | `60` |

---

## 7. API Documentation

Interactive Swagger documentation is available at `[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)` when the backend is running.

### Public Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/events` | List events (supports status filtering) |
| `GET` | `/api/events/{id}` | Get details for a single event |
| `POST` | `/api/events/{id}/register` | Register for an event |

### Admin Endpoints (Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/admin/login` | Authenticate admin and receive JWT token |
| `GET` | `/api/admin/stats` | Get dashboard counts (events, registrations, upcoming) |
| `GET` | `/api/admin/events` | List all events for admin management |
| `POST` | `/api/admin/events` | Create a new event |
| `PUT` | `/api/admin/events/{id}` | Update an existing event |
| `DELETE` | `/api/admin/events/{id}` | Delete an event and its registrations |
| `GET` | `/api/admin/events/{id}/registrations?search=` | View and search registrations for an event |

---

## 8. Running & Testing

* **API Testing:** Use FastAPI's built-in Swagger UI at `[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)` to test validation rules (e.g., invalid capacity, duplicate email registration, unauthorized access returning `401`).
* **Frontend & Mobile Testing:** Open `http://localhost:5173` in Chrome, open Developer Tools (`Ctrl+Shift+I`), and toggle Device Toolbar (`Ctrl+Shift+M`) to verify responsive layouts on mobile (e.g., iPhone SE) and tablet viewports.

---

## 9. Screenshots

### Public Events Page
![Public Events Page](screenshots/events-list.jpg)

### Mobile View
![Mobile View](screenshots/mobile-view.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Manage Events
![Manage Events](screenshots/admin-events.png)

```

---

## 10. Known Limitations

- **Local Deployment Only:** The application is configured for local development and has not been deployed to a live hosting environment.
- **Image Handling:** Event banners use external image URLs rather than direct file uploads or image compression.
- **Session Persistence:** Admin JWT tokens are stored in `sessionStorage`, meaning the admin is logged out when the browser tab is closed or when the token expires.
- **Single Admin Account:** Authentication supports a single admin account configured via environment variables rather than multi-user role management.
- **Automated Tests:** Validation and edge cases were verified manually via Swagger UI and the browser rather than through an automated test suite.





