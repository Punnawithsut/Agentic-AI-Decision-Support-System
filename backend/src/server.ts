import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import * as z from "zod";
import { auth } from "./lib/auth";
import { HttpError } from "./domain/error.domain";
import { app as authRoutes } from "./routes";
import { API_PREFIX } from "./config/api";

const port = Number(process.env.PORT ?? 3001);

const app = new Elysia()
  .onError(({ error, set }) => {
    if (error instanceof HttpError) {
      set.status = error.statusCode;
      return { message: error.message };
    }
  })
  .use(
    cors({
      origin: process.env.WEB_URL ?? "http://localhost:3000",
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  )
  .mount(auth.handler)
  .group(API_PREFIX, (api) =>
    api
      .use(authRoutes)
      .get("/health", () => ({ ok: true }), {
        detail: {
          tags: ["Health"],
          summary: "Check API health",
        },
      }),
  )
  .use(
    openapi({
      path: `${API_PREFIX}/swagger`,
      mapJsonSchema: {
        zod: z.toJSONSchema,
      },
      scalarConfig: {
        spec: {
          url: `${API_PREFIX}/swagger/json`,
        },
      },
      documentation: {
        info: {
          title: "ShelfFlow API",
          version: "0.1.0",
          description: "Supermarket inventory decision-support API",
        },
        tags: [
          { name: "Auth", description: "Authentication endpoints" },
          { name: "Health", description: "Service health" },
        ],
      },
    }),
  )
  .listen(port);

console.log(`API: http://localhost:${app.server?.port}`);
console.log(`Swagger UI: http://localhost:${port}${API_PREFIX}/swagger`);
console.log(`OpenAPI JSON: http://localhost:${port}${API_PREFIX}/swagger/json`);