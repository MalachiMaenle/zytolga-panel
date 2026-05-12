import postgres from "postgres";

const connectionString = Deno.env.get("DATABASE_URL") ??
  "postgres://zytolga:password@localhost:5432/zytolga_panel";

export const db = postgres(connectionString, {
  max: 10,
  idle_timeout: 30,
});

export type { Row } from "postgres";
