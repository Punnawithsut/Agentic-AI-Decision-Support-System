# Backend

## Local setup

From the backend directory, install dependencies and create your local environment file:

```powershell
bun install
Copy-Item .env.example .env
```

Generate a secret and replace `BETTER_AUTH_SECRET` in `.env` with its output:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

From the backend directory, start PostgreSQL, apply migrations, and start the API:

```powershell
docker compose -f ..\infra\compose.yaml up -d postgres
bun run db:migrate
bun run dev
```

If you change the Drizzle schema, run `bun run db:generate`, review the migration, then apply it with `bun run db:migrate`.

## API routes

All backend endpoints use the shared prefix in `src/config/api.ts` (currently `/api/v1`). The Elysia server exposes health and Swagger endpoints at:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/health` | Check API health |
| `GET` | `/api/v1/swagger` | Open API documentation |
| `GET` | `/api/v1/swagger/json` | Read the OpenAPI document |

The auth service routes are:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/auth/sign-up` | Create an account through the auth service |
| `POST` | `/api/v1/auth/sign-in` | Sign in through the auth service |
| `POST` | `/api/v1/auth/sign-out` | End the current session |

Better Auth's native endpoints are mounted under `/api/v1/api/auth`:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/api/auth/sign-up/email` | Create an account |
| `POST` | `/api/v1/api/auth/sign-in/email` | Sign in |
| `GET` | `/api/v1/api/auth/get-session` | Read the current session |
| `POST` | `/api/v1/api/auth/sign-out` | End the current session |

Browser requests must use `credentials: "include"` so the session cookie is stored and sent.
Set `WEB_URL` to the exact frontend origin; the backend uses it for CORS and Better Auth trusted origins.

```ts
const response = await fetch("http://localhost:3001/api/v1/api/auth/sign-up/email", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({
    name: "Ada Lovelace",
    email: "ada@example.com",
    password: "use-a-strong-password",
  }),
});

const result = await response.json();
```

Login uses the same cookie settings and sends only the email and password:

```ts
const response = await fetch("http://localhost:3001/api/v1/api/auth/sign-in/email", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({ email: "ada@example.com", password: "use-a-strong-password" }),
});

const result = await response.json();
```
