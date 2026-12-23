# SportCheck

SportCheck is a web app for amateur sports clubs. Players log daily wellness, training load, and muscle pain. Coaches manage teams, review player status, and receive alerts.

## English summary

This repository contains a React frontend and a PHP/MySQL backend. The original project README and meeting notes were written in Spanish and Catalan. The sections below describe the current code, how to run it, and what is unfinished.

The app supports registration and login, player wellness and training logs, a muscle map with recommendations, team membership, coach dashboards, ACWR/injury-risk calculations, and alerts. Protected API endpoints now require the login token.

This is an academic team project from *Laboratori Integrat del Software (LIS)*. It is not a finished production service.

## What the project does

- Player accounts can record daily wellness (sleep, fatigue, muscle soreness, mood).
- Players can log individual training sessions and mark rest days.
- A muscle map stores pain reports and shows prevention recommendations by body zone.
- Coaches can create teams, add players, schedule collective sessions, and inspect player history.
- The backend calculates ACWR and a risk indicator from workload and wellness data, then creates alerts.

## Tech stack

**Frontend**
- React 19
- React Router 7
- Create React App (`react-scripts`)
- Chart.js

**Backend**
- PHP 8 with PDO
- MySQL / MariaDB

The frontend talks to `http://localhost/SportCheck/backend/api`. Adjust that base URL if your local Apache alias is different.

## Setup

### Prerequisites

- Node.js 18+
- PHP 8+
- MySQL 8+ or MariaDB
- Apache or another PHP-capable local server (XAMPP is the setup the original project used)

### Database

```bash
mysql -u root -p < db/schema.sql
mysql -u root -p < db/seed.sql
```

`db/schema.sql` creates the tables used by the current PHP API. `db/seed.sql` inserts fictional demo accounts:

| Email | Password | Role |
|-------|----------|------|
| `player@example.com` | `DemoPass1!` | player |
| `coach@example.com` | `DemoPass1!` | coach |
| `dual@example.com` | `DemoPass1!` | player and coach |

Demo team access code: `DEMO01`.

### Backend

Default connection settings in `backend/config/database.php` are:

- host: `localhost`
- database: `sportcheck_db`
- user: `root`
- password: empty

Override them with `SPORTCHECK_DB_HOST`, `SPORTCHECK_DB_NAME`, `SPORTCHECK_DB_USER`, and `SPORTCHECK_DB_PASSWORD` if needed.

Place the repository so the API is reachable at `/SportCheck/backend/api`, matching the frontend URLs. On Apache, `backend/.htaccess` forwards the `Authorization` header to PHP.

### Frontend

```bash
cd frontend
npm install
npm start
```

The React app opens at `http://localhost:3000`. After login, API requests send `Authorization: Bearer <token>`.

## Project layout

```
backend/api/          PHP endpoints
backend/config/       Database connection and CORS
backend/tests/        Manual PHPUnit-style API scripts
backend/uploads/      Default avatar only
frontend/             React app
db/schema.sql         Current schema and reference data
db/seed.sql           Fictional demo users and one team
Minutes/              Meeting notes from the academic project
Testing/              Manual test notes
```

## API authentication

`login.php` and `register.php` are public. Other endpoints require a valid `api_token` from login, sent as `Authorization: Bearer <token>`.

The API uses the authenticated user instead of trusting a client-supplied `user_id` or `coach_id`. Coaches can read player data only for players on their own teams. Profile updates cannot assign the `admin` role. Profile photo uploads accept JPEG, PNG, WEBP, or GIF files up to 2 MB.

## Testing

`backend/tests` contains PHP scripts written in PHPUnit style. The repository does not include Composer, `phpunit.xml`, or CI, so those scripts are not a one-command test suite.

Frontend tests, if you want to run the Create React App runner:

```bash
cd frontend
npm test
```

## Current status

Working pieces in this tree include registration, login, wellness, training logs, teams, the muscle map, history views, and alerts.

Unfinished or limited parts:

- There is no logout API; the frontend clears local session data.
- Backend tests are not wired to PHPUnit or CI.
- IGR/ACWR needs enough recorded history before the UI treats the score as complete.
- CORS is limited to the local React origin `http://localhost:3000`.
- Meeting notes in `Minutes/` are historical academic records, not product documentation.

## License

This is a team academic project. No open-source license is added here.
