# YAYshop Backend

Node.js + Express API for YAYshop, powered by Prisma + SQLite.

## Setup

```bash
npm install
npm run db:setup
npm run dev
```

Server runs on `http://localhost:5000`

## Database commands

| Command            | Description                          |
|--------------------|--------------------------------------|
| `npm run db:setup` | Generate client, create DB, seed data |
| `npm run db:push`  | Push schema changes to DB            |
| `npm run db:seed`  | Re-seed products                     |
| `npm run db:generate` | Regenerate Prisma client          |

## Available endpoints

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | `/`                   | API info                 |
| GET    | `/api/health`         | Health check             |
| GET    | `/api/products`       | List all products        |
| GET    | `/api/products/:id`   | Get single product       |
| POST   | `/api/auth/register`  | Register new user        |
| POST   | `/api/auth/login`     | Login                    |
| GET    | `/api/auth/me`        | Get current user (auth)  |

## Scripts

- `npm run dev`  – start with auto-reload
- `npm start`    – start production server
