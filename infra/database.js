import { Client } from "pg";

function getSSLConfig() {
  if (process.env.POSTGRES_CA) {
    return { ca: process.env.POSTGRES_CA };
  }

  return process.env.POSTGRES_SSL === "true" ? true : false;
}

export async function query(queryObject) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    ssl: getSSLConfig(),
  });

  try {
    await client.connect();
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}
