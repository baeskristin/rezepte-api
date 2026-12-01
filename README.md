# 🍳 Recipe API

A full-stack recipe application with a REST API, a React frontend, and a PostgreSQL database.

## 🚀 Features

- Browse and search recipes by name or ingredient
- Create and delete recipes from the frontend
- Add ingredient names and amounts when creating a recipe
- REST API with Swagger documentation
- PostgreSQL database initialized with the scripts in `db-init/`
- Docker Compose setup for the frontend, API, and database

## 🛠️ Tech Stack

- **Frontend:** React, Vite, CSS, Nginx
- **API:** Node.js, Express, TypeScript
- **Database:** PostgreSQL
- **Development and deployment:** Docker, Docker Compose

## 📦 Getting Started

### Prerequisites

- Docker Desktop with Docker Compose
- Node.js 22+ and npm (only needed to run the frontend outside Docker)

### Configure environment

Create a `.env` file in the repository root. These values are for local development; use your own password and do not commit the file.

```env
DB_USER=postgres
DB_PASSWORD=change-this-password
DB_NAME=recipes
DB_PORT=5432
API_PORT=3001
FRONTEND_PORT=5173
```

### Run the complete application with Docker

From the repository root:

```bash
docker compose up --build -d
```

Open the frontend at [http://localhost:5173](http://localhost:5173). The host port is controlled by `FRONTEND_PORT` in `.env`.

The API and interactive documentation are available at [http://localhost:3001/swagger](http://localhost:3001/swagger). The API host port is controlled by `API_PORT`.

To stop the services:

```bash
docker compose down
```

### Run the frontend with Vite

For frontend hot reload, keep the database and API in Docker and run Vite on your host:

```bash
docker compose up -d db api
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api/rezepte` requests to the API.

### Deploy frontend and API to Vercel

Deploy this repository as two Vercel projects:

1. **API project:** use the repository root as the Root Directory. The root `app.ts` exports the Express app.
2. **Frontend project:** connect the same repository again and set its Root Directory to `frontend`. Vercel detects Vite automatically.

The API project needs a PostgreSQL database reachable from Vercel; the local Docker database cannot be used for a hosted deployment. Add `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` to the API project's environment variables. Set `DB_SSL=true` if the database provider requires TLS. Initialize the hosted database with `db-init/01-tables.sql` and `db-init/02-seed.sql`.

Set `VITE_API_BASE_URL` in the frontend project to the deployed API's recipe endpoint, for example `https://your-api.vercel.app/recipes`. Set `FRONTEND_ORIGIN` in the API project to the frontend's origin, for example `https://your-frontend.vercel.app`, so the API allows browser requests from that deployment.

## 📚 API

The main recipe endpoints are `GET /recipes`, `POST /recipes`, and `DELETE /recipes/:id`. Deleting a recipe requires an API key. See the Swagger page for request and response details.
