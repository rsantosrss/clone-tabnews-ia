import { Suspense } from "react";
import ConfettiCelebration from "./confetti-celebration";

export const dynamic = "force-dynamic";

const TABNEWS_API_URL =
  "https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1&strategy=new";
const CACHE_TTL_MS = 60_000;
const FETCH_TIMEOUT_MS = 5_000;

const numberFormatter = new Intl.NumberFormat("pt-BR");

const statsFallback = (
  <div className="stats" aria-busy="true" aria-live="polite">
    <span className="stats-label">Conteúdos publicados no TabNews</span>
    <span className="stats-value stats-placeholder" aria-hidden="true">
      —
    </span>
  </div>
);

let cachedCount = {
  value: null,
  expiresAt: 0,
};
let inFlightCountPromise = null;

async function fetchPublishedContentsCount() {
  let response;

  try {
    response = await fetch(TABNEWS_API_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const totalHeader = response.headers.get("x-pagination-total-rows");
    if (!totalHeader) {
      return null;
    }

    const total = Number(totalHeader);
    if (!Number.isFinite(total) || total < 0) {
      return null;
    }

    return total;
  } catch {
    return null;
  } finally {
    response?.body?.cancel().catch(() => {});
  }
}

async function getPublishedContentsCount() {
  const now = Date.now();

  if (cachedCount.value !== null && now < cachedCount.expiresAt) {
    return cachedCount.value;
  }

  if (!inFlightCountPromise) {
    inFlightCountPromise = fetchPublishedContentsCount()
      .then((total) => {
        if (total !== null) {
          cachedCount = {
            value: total,
            expiresAt: Date.now() + CACHE_TTL_MS,
          };
        }
        return total;
      })
      .finally(() => {
        inFlightCountPromise = null;
      });
  }

  return inFlightCountPromise;
}

async function PublishedContentsStats() {
  const totalContents = await getPublishedContentsCount();

  return (
    <div className="stats" aria-live="polite">
      {totalContents !== null ? (
        <>
          <span className="stats-label">Conteúdos publicados no TabNews</span>
          <strong className="stats-value">
            {numberFormatter.format(totalContents)}
          </strong>
        </>
      ) : (
        <span className="stats-error">
          Não foi possível consultar o total de conteúdos publicados no momento.
        </span>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <main className="container">
      <ConfettiCelebration />

      <section className="card">
        <span className="badge">Em construção</span>

        <h1>Estamos reconstruindo o TabNews</h1>

        <p className="message">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto.
        </p>

        <Suspense fallback={statsFallback}>
          <PublishedContentsStats />
        </Suspense>

        <a
          className="official-link"
          href="https://www.tabnews.com.br"
          target="_blank"
          rel="noopener noreferrer"
        >
          Visitar o site oficial do TabNews
        </a>
      </section>
    </main>
  );
}
