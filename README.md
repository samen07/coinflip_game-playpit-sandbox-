# Coinflip Game

Simple web application with a Node.js/Express backend, MongoDB database, and static HTML/CSS/JS frontend.

## Tech Stack

- **Backend:** Node.js, Express, Mongoose, `bcrypt`, `jsonwebtoken`, `dotenv`, `cors`
- **Database:** MongoDB (`mongo:7.0` via Docker Compose)
- **Frontend:** Vanilla HTML, CSS, JavaScript

## Architecture

### Local Startup (Verified)

```mermaid
flowchart LR
    Browser["Browser (User)"]

    subgraph Local["Host Machine"]
        FE["frontend: http-server (port 8080 or 8081)"]
        BE["backend: node server.js (port 5000)"]
    end

    subgraph Docker["Docker"]
        DB["coinflip_game-mongodb (mongo:7.0, 27017:27017)"]
        DBVol[("Volume: mongodb_data")]
    end

    Browser -->|"HTTP static HTML/JS/CSS"| FE
    Browser -->|"REST/JSON + JWT (localhost:5000)"| BE
    BE -->|"mongodb://localhost:27017/coinflip_game"| DB
    DB --- DBVol
```

### Docker Compose Stack (Not Yet Verified End-to-End)

```mermaid
flowchart LR
    Browser["Browser (User)"]

    subgraph Net["Docker Compose: app_network"]
        FE["frontend: nginx:alpine (3000:80)"]
        BE["backend: node:26 (5000:5000, DOCKER=true)"]
        DB["mongodb: mongo:7.0 (27017:27017)"]
        JK["jenkins: jenkins/lts (8080:8080, 50000:50000)"]
        DBVol[("Volume: mongodb_data")]
        JKVol[("Volume: jenkins_home")]
    end

    Browser -->|"HTTP localhost:3000"| FE
    Browser -->|"REST/JSON + JWT localhost:5000"| BE
    Browser -->|"HTTP localhost:8080"| JK
    BE -->|"mongodb://mongodb:27017/coinflip_game"| DB
    DB --- DBVol
    JK --- JKVol
```

> Note: in Docker Compose mode, `frontend` (`nginx`) serves static files only and does not proxy API calls — the browser sends requests directly to `http://localhost:5000` (configured in `frontend/scripts.js`). Also, port `8080` is used by Jenkins while the frontend moves to port `3000`.

## Project Structure

```text
.
├── backend/
│   ├── server.js          # Express API & MongoDB connection (port 5000)
│   ├── package.json       # Backend dependencies & Playwright test script
│   ├── .env.example       # Sample environment variables for Docker mode
│   ├── .dockerignore      # Excludes node_modules and local files from Docker context
│   ├── Dockerfile         # Backend container image (node:26)
│   └── src/tests/         # Playwright autotests (not yet re-verified)
├── frontend/
│   ├── index.html         # Login / registration page
│   ├── game.html          # Game page
│   ├── add-money.html     # Balance top-up page
│   ├── scripts.js         # Frontend logic (targets http://localhost:5000)
│   ├── styles.css         # Styles
│   └── Dockerfile         # Nginx static image
└── docker-compose.yml     # Full stack definition (MongoDB, backend, frontend, Jenkins)
```

## Prerequisites

- **Node.js** (verified locally on `v22.11.0`, npm `11.0.0`; Docker backend uses `node:26` / `v26.15.1`)
- **Docker & Docker Compose** (recommended for running MongoDB) — or a local MongoDB instance listening on `localhost:27017`
- **`http-server`** for serving the frontend locally (`npm install -g http-server`, or run via `npx http-server`)

## Local Startup (Verified)

### 1. Start MongoDB

From the repository root, start the MongoDB container:

```bash
docker compose up -d mongodb
```

This starts `coinflip_game-mongodb` (`mongo:7.0`) on port `27017` with the `mongodb_data` volume.

> **Alternative without Docker:** start a local `mongod` instance listening on `mongodb://localhost:27017/coinflip_game`.

### 2. Install Dependencies and Start the Backend

From the `backend/` directory:

```bash
cd backend
npm install
node server.js
```

Expected console output:

```text
MongoDB URI: mongodb://localhost:27017/coinflip_game
Server running on port 5000
Connected to MongoDB at mongodb://localhost:27017/coinflip_game
```

Notes:

- The backend uses native **`bcrypt`** (not `bcryptjs`), installed automatically by `npm install` from `backend/package.json`.
- There is no `npm start` script in `backend/package.json` yet; use `node server.js`.
- There is no `/` or `/health` endpoint — seeing `Cannot GET /` when opening `http://localhost:5000/` in a browser is expected and confirms Express is responding.
- **Environment variables:** when running locally without `DOCKER=true`, `backend/.env` is **ignored** and `backend/server.js` connects directly to `mongodb://localhost:27017/coinflip_game`. See `backend/.env.example` for the `MONGODB_URI` variable used with Docker Compose.

### 3. Start the Frontend

From the `frontend/` directory:

```bash
cd frontend
http-server .
```

Open `http://localhost:8080` in your browser.

Notes:

- If port `8080` is already in use, `http-server` automatically binds to the next available port (e.g., `http://localhost:8081`).
- `frontend/scripts.js` expects the backend at `http://localhost:5000`.

## API Endpoints

| Method | Path         | Auth         | Body / Notes                                                            |
| ------ | ------------ | ------------ | ----------------------------------------------------------------------- |
| `POST` | `/register`  | No           | `{ "email", "password" }`                                               |
| `POST` | `/login`     | No           | `{ "email", "password" }` — returns `{ "message", "token" }`            |
| `POST` | `/logout`    | Bearer token | Revokes token in memory                                                 |
| `GET`  | `/balance`   | Bearer token | Returns current user balance                                            |
| `POST` | `/play`      | Bearer token | `{ "bet", "choice" }` where `choice` is `"black"`, `"red"`, or `"zero"` |
| `POST` | `/add-money` | Bearer token | `{ "amount" }`                                                          |

## Troubleshooting

- **`EADDRINUSE` on port `5000`:** another `node server.js` process is already running. Stop it before starting a new instance.
- **Frontend starts on `8081` instead of `8080`:** another process (e.g., an older `http-server` or Jenkins) is already using port `8080`. Either open the printed URL or stop the existing process.
- **MongoDB connection retries and exits:** ensure Docker Desktop is running and `coinflip_game-mongodb` is up (`docker compose ps`).

## Docker Compose (Not Yet Verified End-to-End)

`docker-compose.yml` defines the following services and host ports:

- `mongodb` — `27017:27017`
- `backend` — `5000:5000` (`DOCKER=true`, `MONGODB_URI=mongodb://mongodb:27017/coinflip_game`)
- `frontend` — `3000:80`
- `jenkins` — `8080:8080`, `50000:50000`

> `docker compose build backend` has been verified on `node:26` (`v26.15.1`), while full stack startup via `docker compose up` has **not** been tested end-to-end yet.
>
> - `version: '3.8'` in `docker-compose.yml` is obsolete and ignored by modern Docker Compose.

## Autotests (TODO: Verify)

Playwright tests are located in `backend/src/tests/`, and `backend/package.json` defines:

```bash
cd backend
npm test
```

Running the test suite and verifying all required dependencies (including any browser binaries via `npx playwright install`) has **not** been re-verified yet.
