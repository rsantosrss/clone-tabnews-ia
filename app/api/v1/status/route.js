import { query } from "../../../../infra/database.js";

export async function GET() {
  const updatedAt = new Date().toISOString();

  const result = await query(`
    SELECT
      current_setting('server_version') AS version,
      current_setting('max_connections')::int AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections;
  `);

  const databaseStatus = result.rows[0];

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        version: databaseStatus.version,
        max_connections: databaseStatus.max_connections,
        opened_connections: databaseStatus.opened_connections,
      },
    },
  });
}
