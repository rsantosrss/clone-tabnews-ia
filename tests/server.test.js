import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { startNextServer } from "./helpers/next-server.js";

describe("Servidor Next.js em produção", () => {
  let nextServer;

  beforeAll(async () => {
    nextServer = await startNextServer();
  });

  afterAll(async () => {
    await nextServer?.stop();
  });

  test('a home retorna 200 e mostra "Em Construção"', async () => {
    const response = await fetch(`${nextServer.baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/em construção/i);
  });

  test("um endereço que não existe retorna 404", async () => {
    const response = await fetch(
      `${nextServer.baseUrl}/endereco-que-nao-existe`,
    );
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
