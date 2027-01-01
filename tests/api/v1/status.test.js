import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { startNextServer } from "../../helpers/next-server.js";

describe("GET /api/v1/status", () => {
  let nextServer;

  beforeAll(async () => {
    nextServer = await startNextServer();
  });

  afterAll(async () => {
    await nextServer?.stop();
  });

  test("retorna data/hora atual e informações reais do banco de dados", async () => {
    const beforeRequest = Date.now();
    const response = await fetch(`${nextServer.baseUrl}/api/v1/status`);
    const afterRequest = Date.now();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");

    const body = await response.json();

    expect(body.updated_at).toBeDefined();
    const parsedUpdatedAt = new Date(body.updated_at);
    expect(parsedUpdatedAt.toISOString()).toBe(body.updated_at);
    expect(parsedUpdatedAt.getTime()).toBeGreaterThanOrEqual(beforeRequest);
    expect(parsedUpdatedAt.getTime()).toBeLessThanOrEqual(afterRequest);

    expect(body.dependencies.database.version).toBe("19.0");
    expect(body.dependencies.database.max_connections).toBe(100);
    expect(body.dependencies.database.opened_connections).toBe(1);
  });

  test("não vaza conexões abertas em chamadas consecutivas", async () => {
    const response = await fetch(`${nextServer.baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.dependencies.database.opened_connections).toBe(1);
  });

  test("teste sem expect de propósito para validar check do ESLint", async () => {
    const response = await fetch(`${nextServer.baseUrl}/api/v1/status`);
    await response.body?.cancel();
  });
});
