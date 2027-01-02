import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { parseEnv } from "node:util";

const HOST = "127.0.0.1";
const NEXT_BIN = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
const ENV_DEV_PATH = path.resolve(process.cwd(), ".env.development");

function loadEnvDevelopment() {
  if (!fs.existsSync(ENV_DEV_PATH)) {
    return {};
  }

  return parseEnv(fs.readFileSync(ENV_DEV_PATH, "utf8"));
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, HOST, () => {
      const address = server.address();
      server.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(address.port);
      });
    });
  });
}

async function waitForServer(url, child, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `Servidor Next.js encerrou antes de ficar pronto (code ${child.exitCode}).`,
      );
    }

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(1_000),
      });
      await response.body?.cancel();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(`Servidor Next.js não respondeu em ${timeoutMs}ms (${url}).`);
}

async function stopServer(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  await new Promise((resolve) => {
    const killTimer = setTimeout(() => {
      child.kill("SIGKILL");
    }, 5_000);

    child.once("exit", () => {
      clearTimeout(killTimer);
      resolve();
    });

    child.kill("SIGTERM");
  });
}

export async function startNextServer() {
  const port = await getFreePort();
  const baseUrl = `http://${HOST}:${port}`;
  const envFromFile = loadEnvDevelopment();

  const server = spawn(
    process.execPath,
    [NEXT_BIN, "start", "-H", HOST, "-p", String(port)],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...envFromFile, ...process.env, NODE_ENV: "production" },
    },
  );

  let stderr = "";
  server.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  try {
    await waitForServer(baseUrl, server);
  } catch (error) {
    await stopServer(server);
    throw new Error(`${error.message}\n${stderr}`.trim(), { cause: error });
  }

  return {
    baseUrl,
    stop: () => stopServer(server),
  };
}
