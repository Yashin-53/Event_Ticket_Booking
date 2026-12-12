# 🎟️ Eventix – Event Ticket Booking System

A full-stack MERN app (MongoDB, Express, React, Node) built for the Incubyte TDD kata. Users browse upcoming events, search and filter them, book tickets and cancel bookings. Admins manage events and seats.

## Features

- JWT authentication (register / login), with user and admin roles
- Events with unique code, name, venue, category, date and time, price and seats
- Search by name or venue, category, date range and price range
- Booking with a ticket count, price captured at booking time, and a confirmed or cancelled status
- Cancellation by the owner only, before the event starts, returning seats; no double cancellation
- Admin console to add, edit and delete events and to add seats
- Dark, glassy, responsive UI with ticket-style cards, seat meters and a booking stepper

## Tech stack

| Layer | Tools |
| --- | --- |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs |
| Database | MongoDB |
| Frontend | React (Vite), Tailwind CSS, React Router, lucide-react |
| Tests | Jest, Supertest |

## Project structure

```
backend/   Express API (routes → services → models), tests/, seed script
frontend/  React SPA (pages, components, context)
prompts/   AI chat history
docs/      Screenshots and test report
```

## Setup

**Prerequisites:** Node.js 18+, and MongoDB running locally (or an Atlas connection string).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # on Windows: copy .env.example .env
npm run build             # compile the TypeScript backend to dist/
npm run seed              # creates the admin user and sample events
npm run dev               # API on http://localhost:5000
```

`.env` values: `PORT`, `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

> `npm run seed` wipes the users, events and bookings collections, then recreates them.

**Admin login (after seeding):** `admin@tickets.com` / `Admin@123`. Anyone who registers through the app is a normal user.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173 (proxies /api to port 5000)
```

## Live demo

To publish the app, deploy the API to Render, the frontend to Vercel, and use MongoDB Atlas:

1. **Create the Atlas database.** Create a cluster and database user, allow the selected Render service's outbound IPs in Atlas Network Access, and copy the MongoDB connection string. Keep the URI private and percent-encode special characters in its username or password.
2. **Deploy the API to Render.** Create a Blueprint from this repository using [`render.yaml`](./render.yaml). Set `MONGO_URI` in the Render dashboard; the Blueprint generates `JWT_SECRET`. Render uses `/api/health` for its health check.
3. **Seed an empty database.** In `backend`, set `MONGO_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in a local, untracked `.env`, then run `npm ci`, `npm run build`, and `npm run seed`. Seeding deletes existing users, events, and bookings, so only run it against a fresh database.
4. **Deploy the frontend to Vercel.** Import the repository and set the project root to `frontend`. The [`vercel.json`](./frontend/vercel.json) rewrite sends `/api/*` requests to the Render service; if Render assigned a different service URL, update the rewrite destination before deploying.

The Vercel deployment URL is the live demo URL. Store deployment credentials only in the respective provider dashboards or local ignored environment files; do not commit them.

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | public | Create a user account |
| POST | `/api/auth/login` | public | Log in and receive a token |
| GET | `/api/events` | user | Upcoming events, soonest first |
| GET | `/api/events/search` | user | Query: `q`, `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| POST | `/api/events` | admin | Create an event (`code`, `name`, `venue`, `category`, `date`, `price`, `seats`) |
| PUT | `/api/events/:id` | admin | Update details (seats change only via add-seats) |
| DELETE | `/api/events/:id` | admin | Delete an event and cancel its confirmed bookings |
| POST | `/api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | user | `{ "tickets": 2 }` |
| GET | `/api/bookings/me` | user | The logged-in user's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | owner | Cancel a booking |

## Business rules

- Event codes are unique, case-insensitive. Duplicates return `409`.
- Tickets must be a whole number from 1 up to the seats available. Otherwise `400` and the seat count is untouched.
- Events whose date has passed cannot be booked.
- `totalPrice` is the ticket price at booking time multiplied by the tickets.
- Seats are reserved with a single conditional update (`seatsAvailable >= tickets`), so concurrent bookings cannot oversell.
- Only the booking's owner can cancel, only before the event starts, and only once.

## Testing (TDD)

```bash
cd backend
npm test            # run the suite
npm run coverage    # with coverage
npm run report      # writes the full report to docs/test-report.txt
```

Tests run against a real MongoDB. By default they use `mongodb://127.0.0.1:27017/ticket_booking_test`, or set `MONGO_URI_TEST`. Each test starts with empty collections.

The git history follows red → green → refactor: each feature has a `test(...)` commit with failing tests, followed by a `feat(...)` commit that makes them pass.

### Test report

> Run `npm run report` and paste the summary here before submitting (full output goes to `docs/test-report.txt`).

## Screenshots

| | |
| --- | --- |
| ![Register](docs/screenshots/01-register.png) | ![Events](docs/screenshots/02-events.png) |
| ![Search and filters](docs/screenshots/03-search-filters.png) | ![Booking](docs/screenshots/04-book-modal.png) |
| ![My bookings](docs/screenshots/05-my-bookings.png) | ![Admin](docs/screenshots/06-admin.png) |
| ![Admin form](docs/screenshots/07-admin-form.png) | ![Mobile](docs/screenshots/08-mobile.png) |

## My AI Usage

**Tools used**

- **Claude (Anthropic, claude.ai chat):** generated the first version of the whole project from the kata PDF: backend, tests, React UI and this README.
- **GitHub Copilot (VS Code agent):** used for later changes and review inside the editor. *Update this line with what you actually used it for.*

**How I used them**

- Gave Claude the kata PDF and asked for the full MERN project, with simple code, light comments and a creative UI.
- Claude worked feature by feature: it wrote the tests first and committed them failing, then wrote the implementation and committed it passing, then refactored. Commits carry a `Co-authored-by: Claude` trailer.
- Claude ran the backend suite and drove the UI in a headless browser to take the screenshots.

**Reflection**

> Replace this paragraph with your own reflection on how AI changed your workflow: what it sped up, what you reviewed or changed yourself, and what you would do differently. Be ready to discuss it in the interview.
