import axios from 'axios';
import { fetchLatestBaileysVersion, WAVersion } from 'baileys';

type WaWebVersion = { version: WAVersion; isLatest: boolean; error?: unknown };

const VERSION_TTL_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5_000;

let latest: { value: WaWebVersion; expiresAt: number };
let pending: Promise<WaWebVersion>;

/**
 * Every instance needs this version before opening its connection, so they all share
 * one request instead of downloading it again. Only successful answers are kept.
 */
export const fetchLatestWaWebVersion = (): Promise<WaWebVersion> => {
  if (latest && Date.now() < latest.expiresAt) return Promise.resolve(latest.value);

  pending ??= requestVersion()
    .then((value) => {
      if (value.isLatest) latest = { value, expiresAt: Date.now() + VERSION_TTL_MS };
      return value.isLatest || !latest ? value : latest.value;
    })
    .finally(() => (pending = undefined));

  return pending;
};

const requestVersion = async (): Promise<WaWebVersion> => {
  try {
    const { data } = await axios.get('https://web.whatsapp.com/sw.js', {
      responseType: 'json',
      timeout: REQUEST_TIMEOUT_MS,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const regex = /\\?"client_revision\\?":\s*(\d+)/;
    const match = data.match(regex);

    if (!match?.[1]) {
      return {
        version: (await fetchLatestBaileysVersion()).version as WAVersion,
        isLatest: false,
        error: {
          message: 'Could not find client revision in the fetched content',
        },
      };
    }

    const clientRevision = match[1];

    return {
      version: [2, 3000, +clientRevision] as WAVersion,
      isLatest: true,
    };
  } catch (error) {
    return {
      version: (await fetchLatestBaileysVersion()).version as WAVersion,
      isLatest: false,
      error,
    };
  }
};
