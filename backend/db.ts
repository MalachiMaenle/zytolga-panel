import postgres from "postgres";

const connectionString = Deno.env.get("DATABASE_URL") ??
    "postgres://postgres:admin1@localhost:5432/zytolga_panel";

export const db = postgres(connectionString, {
    max: 5,              // max 5 connections in the pool
    idle_timeout: 20,    // close idle connections after 20s
    connect_timeout: 10, // fail fast if can't connect in 10s
    max_lifetime: 1800,  // recycle connections every 30 min
    onnotice: () => {},  // suppress notice spam
});